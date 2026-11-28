import Decimal from "./Decimal.js";
import { compareDates, growthFactor } from "./Dates.js";
import { FundDistributionWaterfall, WaterfallTier } from "./Model.js";

export interface WaterfallCashFlow {
  date: string;
  amount: Decimal;
}

export interface WaterfallInput {
  /**
   * Capital subject to the waterfall, dated when contributed. Negative
   * amounts are capital returned outside the waterfall (e.g. equalization
   * paid to earlier investors at a subsequent closing).
   */
  contributions: WaterfallCashFlow[];
  /** Gross distributable proceeds attributable to the interest, before the GP's share. */
  distributions: WaterfallCashFlow[];
}

export interface WaterfallOptions {
  /** Replaces the carried interest rate of catch-up targets and split tiers (e.g. from a side letter). */
  carriedInterestPercentage?: Decimal;
  /** Decimal places amounts are rounded to. Defaults to 2. */
  precision?: number;
}

export interface TierAllocation {
  /** Index into the waterfall's `tiers`, or -1 for proceeds left after the last tier. */
  tier_index: number;
  type: WaterfallTier["type"] | "REMAINDER";
  to_investor: Decimal;
  to_general_partner: Decimal;
}

export interface InvestorSplit {
  RETURN_OF_CAPITAL: Decimal;
  PREFERRED_RETURN: Decimal;
  RESIDUAL_PROFIT: Decimal;
  total: Decimal;
}

export interface GeneralPartnerSplit {
  CATCH_UP: Decimal;
  CARRIED_INTEREST: Decimal;
  total: Decimal;
}

export interface WaterfallDistributionResult {
  date: string;
  gross: Decimal;
  tiers: TierAllocation[];
  investor: InvestorSplit;
  general_partner: GeneralPartnerSplit;
}

export interface WaterfallResult {
  distributions: WaterfallDistributionResult[];
  totals: {
    contributed: Decimal;
    distributed: Decimal;
    investor: Decimal;
    general_partner: Decimal;
  };
}

export class UnsupportedWaterfallError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedWaterfallError";
  }
}

function byDate<T extends { date: string }>(flows: T[]): T[] {
  return flows
    .map((flow, index) => ({ flow, index }))
    .sort((a, b) => compareDates(a.flow.date, b.flow.date) || a.index - b.index)
    .map(({ flow }) => flow);
}

/**
 * Runs the distribution waterfall for a single investor interest.
 *
 * Each distribution is applied to the tiers in order, using the interest's
 * cumulative history:
 *
 * - RETURN_OF_CAPITAL pays the investor until cumulative return-of-capital
 *   distributions equal contributed capital.
 * - PREFERRED_RETURN pays the investor until it has received its capital
 *   plus the preferred return, tested as an IRR-style hurdle: the future
 *   value of every contribution less the future value of every prior
 *   investor distribution, each compounded from its own date.
 * - CATCH_UP pays the GP `general_partner_percentage` (investor the rest)
 *   until the GP holds `target_carried_interest_percentage` of cumulative
 *   profit distributions.
 * - CARRIED_INTEREST_SPLIT splits the remainder; a MULTIPLE_OF_CONTRIBUTED_CAPITAL
 *   ceiling stops the tier once the investor's cumulative distributions
 *   reach that multiple of contributed capital.
 *
 * INTERNAL_RATE_OF_RETURN ceilings and CUSTOM tiers cannot be computed from
 * the data model alone and raise UnsupportedWaterfallError. Deal-by-deal
 * waterfalls are run by passing only the contributions and proceeds
 * attributable to the realized investment(s).
 */
export function runWaterfall(
  waterfall: Pick<FundDistributionWaterfall, "tiers">,
  input: WaterfallInput,
  options: WaterfallOptions = {}
): WaterfallResult {
  const precision = options.precision ?? 2;
  const round = (value: Decimal) => value.round(precision);
  const contributions = byDate(input.contributions);
  const distributions = byDate(input.distributions);

  let returnedCapital = Decimal.ZERO;
  let preferredPaid = Decimal.ZERO;
  let investorResidual = Decimal.ZERO;
  let generalPartnerTotal = Decimal.ZERO;
  const investorHistory: WaterfallCashFlow[] = [];
  const results: WaterfallDistributionResult[] = [];

  for (const distribution of distributions) {
    const date = distribution.date;
    const contributed = Decimal.sum(
      contributions
        .filter((c) => compareDates(c.date, date) <= 0)
        .map((c) => c.amount)
    );
    let remaining = distribution.amount;
    let investorThisDistribution = Decimal.ZERO;
    let returnOfCapitalApplies = false;
    const tiers: TierAllocation[] = [];
    const investor: InvestorSplit = {
      RETURN_OF_CAPITAL: Decimal.ZERO,
      PREFERRED_RETURN: Decimal.ZERO,
      RESIDUAL_PROFIT: Decimal.ZERO,
      total: Decimal.ZERO,
    };
    const generalPartner: GeneralPartnerSplit = {
      CATCH_UP: Decimal.ZERO,
      CARRIED_INTEREST: Decimal.ZERO,
      total: Decimal.ZERO,
    };

    const capped = (amount: Decimal) =>
      amount.isPositive()
        ? Decimal.min(round(amount), remaining)
        : Decimal.ZERO;

    waterfall.tiers.forEach((tier, tierIndex) => {
      let toInvestor = Decimal.ZERO;
      let toGeneralPartner = Decimal.ZERO;

      switch (tier.type) {
        case "RETURN_OF_CAPITAL": {
          returnOfCapitalApplies = true;
          toInvestor = capped(contributed.minus(returnedCapital));
          returnedCapital = returnedCapital.plus(toInvestor);
          investor.RETURN_OF_CAPITAL =
            investor.RETURN_OF_CAPITAL.plus(toInvestor);
          break;
        }
        case "PREFERRED_RETURN": {
          const growth = {
            rate: Decimal.from(tier.rate),
            compounding: tier.compounding_type,
            period: tier.compounding_period,
            convention: tier.day_count_convention,
          } as const;
          const futureValue = (flows: WaterfallCashFlow[]) =>
            Decimal.sum(
              flows.map((f) =>
                f.amount.times(growthFactor(f.date, date, growth))
              )
            );
          const hurdle = futureValue(
            contributions.filter((c) => compareDates(c.date, date) <= 0)
          )
            .minus(futureValue(investorHistory))
            .minus(investorThisDistribution);
          const unreturnedCapital = returnOfCapitalApplies
            ? Decimal.max(contributed.minus(returnedCapital), Decimal.ZERO)
            : Decimal.ZERO;
          toInvestor = capped(hurdle.minus(unreturnedCapital));
          preferredPaid = preferredPaid.plus(toInvestor);
          investor.PREFERRED_RETURN =
            investor.PREFERRED_RETURN.plus(toInvestor);
          break;
        }
        case "CATCH_UP": {
          const gpShare = Decimal.from(tier.general_partner_percentage);
          const target =
            options.carriedInterestPercentage ??
            Decimal.from(tier.target_carried_interest_percentage);
          if (gpShare.lte(target)) {
            throw new UnsupportedWaterfallError(
              `Catch-up general_partner_percentage (${tier.general_partner_percentage}) must exceed the target carried interest percentage (${target})`
            );
          }
          const profit = preferredPaid.plus(investorResidual);
          const needed = target
            .times(profit.plus(generalPartnerTotal))
            .minus(generalPartnerTotal)
            .dividedBy(gpShare.minus(target));
          const amount = capped(needed);
          toGeneralPartner = round(amount.times(gpShare));
          toInvestor = amount.minus(toGeneralPartner);
          generalPartner.CATCH_UP =
            generalPartner.CATCH_UP.plus(toGeneralPartner);
          investor.RESIDUAL_PROFIT = investor.RESIDUAL_PROFIT.plus(toInvestor);
          investorResidual = investorResidual.plus(toInvestor);
          generalPartnerTotal = generalPartnerTotal.plus(toGeneralPartner);
          break;
        }
        case "CARRIED_INTEREST_SPLIT": {
          const carry =
            options.carriedInterestPercentage ??
            Decimal.from(tier.carried_interest_percentage);
          let amount = remaining;
          if (tier.ceiling) {
            if (tier.ceiling.metric !== "MULTIPLE_OF_CONTRIBUTED_CAPITAL") {
              throw new UnsupportedWaterfallError(
                `Carried interest split ceilings measured by ${tier.ceiling.metric} are not supported`
              );
            }
            if (carry.lt(Decimal.ONE)) {
              const investorReceived = returnedCapital
                .plus(preferredPaid)
                .plus(investorResidual);
              const capacity = Decimal.from(tier.ceiling.value)
                .times(contributed)
                .minus(investorReceived)
                .dividedBy(Decimal.ONE.minus(carry));
              amount = capped(capacity);
            }
          }
          toGeneralPartner = round(amount.times(carry));
          toInvestor = amount.minus(toGeneralPartner);
          generalPartner.CARRIED_INTEREST =
            generalPartner.CARRIED_INTEREST.plus(toGeneralPartner);
          investor.RESIDUAL_PROFIT = investor.RESIDUAL_PROFIT.plus(toInvestor);
          investorResidual = investorResidual.plus(toInvestor);
          generalPartnerTotal = generalPartnerTotal.plus(toGeneralPartner);
          break;
        }
        case "CUSTOM":
          throw new UnsupportedWaterfallError(
            `CUSTOM waterfall tiers cannot be computed: ${tier.custom_tier_description}`
          );
      }

      remaining = remaining.minus(toInvestor).minus(toGeneralPartner);
      investorThisDistribution = investorThisDistribution.plus(toInvestor);
      tiers.push({
        tier_index: tierIndex,
        type: tier.type,
        to_investor: toInvestor,
        to_general_partner: toGeneralPartner,
      });
    });

    if (remaining.isPositive()) {
      tiers.push({
        tier_index: -1,
        type: "REMAINDER",
        to_investor: remaining,
        to_general_partner: Decimal.ZERO,
      });
      investor.RESIDUAL_PROFIT = investor.RESIDUAL_PROFIT.plus(remaining);
      investorResidual = investorResidual.plus(remaining);
      investorThisDistribution = investorThisDistribution.plus(remaining);
    }

    investor.total = investor.RETURN_OF_CAPITAL.plus(
      investor.PREFERRED_RETURN
    ).plus(investor.RESIDUAL_PROFIT);
    generalPartner.total = generalPartner.CATCH_UP.plus(
      generalPartner.CARRIED_INTEREST
    );
    investorHistory.push({ date, amount: investorThisDistribution });
    results.push({
      date,
      gross: distribution.amount,
      tiers,
      investor,
      general_partner: generalPartner,
    });
  }

  return {
    distributions: results,
    totals: {
      contributed: Decimal.sum(contributions.map((c) => c.amount)),
      distributed: Decimal.sum(distributions.map((d) => d.amount)),
      investor: Decimal.sum(results.map((r) => r.investor.total)),
      general_partner: Decimal.sum(results.map((r) => r.general_partner.total)),
    },
  };
}
