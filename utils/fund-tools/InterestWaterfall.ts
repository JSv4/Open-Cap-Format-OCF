import Decimal from "./Decimal.js";
import { compareDates } from "./Dates.js";
import FundPackage from "./FundPackage.js";
import { Ledger, LedgerEntry } from "./Ledger.js";
import { FundDistributionWaterfall, ReturnOfCapitalTier } from "./Model.js";
import {
  GeneralPartnerSplit,
  InvestorSplit,
  WaterfallInput,
  WaterfallResult,
  runWaterfall,
} from "./Waterfall.js";

const FEE_AND_EXPENSE_PURPOSES = new Set([
  "MANAGEMENT_FEE",
  "FUND_EXPENSES",
  "ORGANIZATIONAL_EXPENSES",
]);
const INVESTOR_WATERFALL_TYPES = [
  "RETURN_OF_CAPITAL",
  "PREFERRED_RETURN",
  "RESIDUAL_PROFIT",
] as const;
const GENERAL_PARTNER_WATERFALL_TYPES = [
  "CATCH_UP",
  "CARRIED_INTEREST",
] as const;

export interface SideLetterOverrides {
  management_fee_rate?: Decimal;
  carried_interest_percentage?: Decimal;
  side_letter_ids: string[];
}

/**
 * Economic overrides granted to the holder of an interest by side letters
 * covering its vehicle. Where several side letters grant the same override,
 * the most recently dated one wins. Side letters are personal to the
 * investor and do not follow a transferred interest.
 */
export function sideLetterOverrides(
  pkg: FundPackage,
  securityId: string
): SideLetterOverrides {
  const issuance = pkg.issuancesBySecurityId.get(securityId);
  const entity = pkg.entityOfSecurity(securityId);
  const overrides: SideLetterOverrides = { side_letter_ids: [] };
  if (!issuance || !entity) return overrides;
  const letters = [...pkg.sideLetters.values()]
    .filter(
      (letter) =>
        letter.stakeholder_id === issuance.stakeholder_id &&
        letter.fund_entity_ids.includes(entity.id) &&
        (!letter.security_ids || letter.security_ids.includes(securityId))
    )
    .sort((a, b) => compareDates(a.date, b.date));
  for (const letter of letters) {
    overrides.side_letter_ids.push(letter.id);
    for (const provision of letter.provisions) {
      if (provision.management_fee_rate !== undefined) {
        overrides.management_fee_rate = Decimal.from(
          provision.management_fee_rate
        );
      }
      if (provision.carried_interest_percentage !== undefined) {
        overrides.carried_interest_percentage = Decimal.from(
          provision.carried_interest_percentage
        );
      }
    }
  }
  return overrides;
}

export function waterfallForSecurity(
  pkg: FundPackage,
  securityId: string
): FundDistributionWaterfall | undefined {
  const waterfallId =
    pkg.classOfSecurity(securityId)?.distribution_waterfall_id;
  return waterfallId ? pkg.waterfalls.get(waterfallId) : undefined;
}

export interface RecordedSplit {
  date: string;
  /** `date|fund_distribution_id` (or the transaction id when no fund distribution is referenced). */
  key: string;
  gross: Decimal;
  investor: InvestorSplit;
  general_partner: GeneralPartnerSplit;
}

export interface InterestWaterfallInput extends WaterfallInput {
  /** The split actually recorded in the package, aligned index-for-index with `distributions`. */
  recorded: RecordedSplit[];
}

function emptySplit(date: string, key: string): RecordedSplit {
  return {
    date,
    key,
    gross: Decimal.ZERO,
    investor: {
      RETURN_OF_CAPITAL: Decimal.ZERO,
      PREFERRED_RETURN: Decimal.ZERO,
      RESIDUAL_PROFIT: Decimal.ZERO,
      total: Decimal.ZERO,
    },
    general_partner: {
      CATCH_UP: Decimal.ZERO,
      CARRIED_INTEREST: Decimal.ZERO,
      total: Decimal.ZERO,
    },
  };
}

const groupKey = (entry: LedgerEntry) =>
  `${entry.date}|${entry.fund_distribution_id ?? entry.transaction_id}`;

/**
 * Assembles the waterfall inputs for one investor interest from a ledger:
 *
 * - contributions toward the commitment (excluding amounts paid outside the
 *   commitment, and fees and expenses when the return-of-capital tier
 *   excludes them), less equalization returned to the interest;
 * - gross proceeds per distribution: the investor's RETURN_OF_CAPITAL,
 *   PREFERRED_RETURN and RESIDUAL_PROFIT components plus the CATCH_UP and
 *   CARRIED_INTEREST components the general partner (or carry vehicle)
 *   received that are attributable to this interest or, pro rata, to the
 *   interests it was transferred from.
 */
export function interestWaterfallInput(
  pkg: FundPackage,
  ledger: Ledger,
  securityId: string
): InterestWaterfallInput {
  const interest = ledger.interests.get(securityId);
  if (!interest) throw new Error(`Security ${securityId} is not in the ledger`);
  const returnOfCapital = waterfallForSecurity(pkg, securityId)?.tiers.find(
    (t): t is ReturnOfCapitalTier => t.type === "RETURN_OF_CAPITAL"
  );
  const excludeFees = returnOfCapital?.includes_fees_and_expenses === false;

  const contributions: WaterfallInput["contributions"] = [];
  const groups = new Map<string, RecordedSplit>();
  const group = (entry: LedgerEntry) => {
    const key = groupKey(entry);
    if (!groups.has(key)) groups.set(key, emptySplit(entry.date, key));
    return groups.get(key)!;
  };

  for (const entry of interest.entries) {
    if (entry.kind === "CONTRIBUTION") {
      const amount =
        entry.components.length === 0
          ? entry.amount
          : Decimal.sum(
              entry.components
                .filter(
                  (c) =>
                    !c.outside_commitment &&
                    !(excludeFees && FEE_AND_EXPENSE_PURPOSES.has(c.type))
                )
                .map((c) => c.amount)
            );
      contributions.push({ date: entry.date, amount });
    } else if (entry.kind === "DISTRIBUTION") {
      if (entry.components.length === 0) {
        const split = group(entry);
        split.investor.total = split.investor.total.plus(entry.amount);
        continue;
      }
      for (const c of entry.components) {
        if (c.type === "EQUALIZATION") {
          contributions.push({ date: entry.date, amount: c.amount.negated() });
        } else if (
          (INVESTOR_WATERFALL_TYPES as readonly string[]).includes(c.type)
        ) {
          const split = group(entry);
          const type = c.type as typeof INVESTOR_WATERFALL_TYPES[number];
          split.investor[type] = split.investor[type].plus(c.amount);
          split.investor.total = split.investor.total.plus(c.amount);
        }
      }
    }
  }

  // Carried interest and catch-up attributable to this interest and its predecessors.
  const attribution = new Map<string, Decimal>([[securityId, Decimal.ONE]]);
  let cursor = interest;
  let scale = Decimal.ONE;
  while (cursor.predecessor_security_id && cursor.predecessor_share) {
    scale = scale.times(cursor.predecessor_share);
    attribution.set(cursor.predecessor_security_id, scale);
    const next = ledger.interests.get(cursor.predecessor_security_id);
    if (!next) break;
    cursor = next;
  }
  for (const holder of ledger.interests.values()) {
    for (const entry of holder.entries) {
      if (entry.kind !== "DISTRIBUTION" || entry.inherited_from) continue;
      for (const c of entry.components) {
        const share = c.attributable_security_id
          ? attribution.get(c.attributable_security_id)
          : undefined;
        if (
          !share ||
          !(GENERAL_PARTNER_WATERFALL_TYPES as readonly string[]).includes(
            c.type
          )
        ) {
          continue;
        }
        const split = group(entry);
        const type = c.type as typeof GENERAL_PARTNER_WATERFALL_TYPES[number];
        const amount = c.amount.times(share);
        split.general_partner[type] = split.general_partner[type].plus(amount);
        split.general_partner.total = split.general_partner.total.plus(amount);
      }
    }
  }

  const recorded = [...groups.values()]
    .map((split) => ({
      ...split,
      gross: split.investor.total.plus(split.general_partner.total),
    }))
    .filter((split) => !split.gross.isZero())
    .sort((a, b) => compareDates(a.date, b.date));
  return {
    contributions,
    distributions: recorded.map((r) => ({ date: r.date, amount: r.gross })),
    recorded,
  };
}

export interface InterestWaterfallResult {
  security_id: string;
  waterfall: FundDistributionWaterfall;
  overrides: SideLetterOverrides;
  input: InterestWaterfallInput;
  result: WaterfallResult;
}

/** Re-runs the governing waterfall for an interest so it can be compared with what was recorded. */
export function runInterestWaterfall(
  pkg: FundPackage,
  ledger: Ledger,
  securityId: string
): InterestWaterfallResult {
  const waterfall = waterfallForSecurity(pkg, securityId);
  if (!waterfall)
    throw new Error(`Security ${securityId} has no distribution waterfall`);
  const overrides = sideLetterOverrides(pkg, securityId);
  const input = interestWaterfallInput(pkg, ledger, securityId);
  const result = runWaterfall(waterfall, input, {
    carriedInterestPercentage: overrides.carried_interest_percentage,
  });
  return { security_id: securityId, waterfall, overrides, input, result };
}
