import Decimal from "./Decimal.js";
import { FundCapTable, InterestPosition, buildCapTable } from "./CapTable.js";
import FundPackage from "./FundPackage.js";

export interface BenefitPlanTestOptions {
  asOf?: string;
  /** Measure holdings by commitment (the usual proxy during fundraising) or capital account. */
  basis?: "COMMITMENT" | "CAPITAL_ACCOUNT";
  /** Plan asset threshold. Defaults to 0.25 (25%). */
  threshold?: Decimal;
}

export interface BenefitPlanClassResult {
  fund_entity_id: string;
  fund_interest_class_id: string;
  /** Holdings counted in the denominator (excludes non-plan sponsor holdings). */
  total_considered: Decimal;
  /** Holdings attributable to benefit plan investors, including look-through of feeder vehicles. */
  benefit_plan_holdings: Decimal;
  /** Sponsor holdings excluded from the test. */
  excluded_sponsor_holdings: Decimal;
  /** benefit_plan_holdings / total_considered, or zero if nothing is considered. */
  percentage: Decimal;
  significant: boolean;
}

const DEFAULT_THRESHOLD = Decimal.from("0.25");
const TESTED_CLASS_TYPES = new Set(["LIMITED_PARTNER", "OTHER"]);

/**
 * US ERISA "significant participation" test (29 C.F.R. 2510.3-101(f)): a
 * vehicle's assets are plan assets if benefit plan investors hold 25% or
 * more of any class of equity interests, disregarding interests held by the
 * general partner, the manager and their affiliates (investor_type SPONSOR)
 * unless those holders are themselves benefit plan investors.
 *
 * A vehicle in the same structure that holds an interest (e.g. a feeder) is
 * looked through: if its own benefit plan percentage is significant, it
 * counts as a benefit plan investor to the extent of that percentage;
 * otherwise it counts as a non-plan investor.
 *
 * This is a screening tool for counsel, not a substitute for legal analysis.
 */
export function benefitPlanInvestorTest(
  pkg: FundPackage,
  fundEntityId: string,
  options: BenefitPlanTestOptions = {}
): BenefitPlanClassResult[] {
  const capTable = buildCapTable(pkg, { asOf: options.asOf });
  return testEntity(pkg, capTable, fundEntityId, options, new Set());
}

function holdingOf(
  position: InterestPosition,
  basis: BenefitPlanTestOptions["basis"]
) {
  return basis === "CAPITAL_ACCOUNT"
    ? position.capital_account
    : position.commitment;
}

function testEntity(
  pkg: FundPackage,
  capTable: FundCapTable,
  fundEntityId: string,
  options: BenefitPlanTestOptions,
  visiting: Set<string>
): BenefitPlanClassResult[] {
  if (visiting.has(fundEntityId)) {
    throw new Error(
      `Circular holding structure detected at fund entity ${fundEntityId}`
    );
  }
  visiting.add(fundEntityId);
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const entityTable = capTable.entities.find(
    (e) => e.fund_entity_id === fundEntityId
  );
  const byClass = new Map<string, BenefitPlanClassResult>();

  for (const position of entityTable?.interests ?? []) {
    if (!position.class_type || !TESTED_CLASS_TYPES.has(position.class_type))
      continue;
    const result =
      byClass.get(position.fund_interest_class_id) ??
      ({
        fund_entity_id: fundEntityId,
        fund_interest_class_id: position.fund_interest_class_id,
        total_considered: Decimal.ZERO,
        benefit_plan_holdings: Decimal.ZERO,
        excluded_sponsor_holdings: Decimal.ZERO,
        percentage: Decimal.ZERO,
        significant: false,
      } as BenefitPlanClassResult);
    byClass.set(position.fund_interest_class_id, result);

    const holding = holdingOf(position, options.basis);
    const profile = pkg.issuancesBySecurityId.get(
      position.security_id
    )?.investor_profile;
    const holderEntity = pkg.entityForStakeholder(position.stakeholder_id);

    if (holderEntity) {
      const lookThrough = aggregatePercentage(
        testEntity(pkg, capTable, holderEntity.id, options, visiting)
      );
      result.total_considered = result.total_considered.plus(holding);
      if (lookThrough.gte(threshold)) {
        result.benefit_plan_holdings = result.benefit_plan_holdings.plus(
          holding.times(lookThrough)
        );
      }
      continue;
    }
    if (
      profile?.investor_type === "SPONSOR" &&
      !profile.is_benefit_plan_investor
    ) {
      result.excluded_sponsor_holdings =
        result.excluded_sponsor_holdings.plus(holding);
      continue;
    }
    result.total_considered = result.total_considered.plus(holding);
    if (profile?.is_benefit_plan_investor) {
      result.benefit_plan_holdings = result.benefit_plan_holdings.plus(holding);
    }
  }

  visiting.delete(fundEntityId);
  return [...byClass.values()].map((result) => {
    const percentage = result.total_considered.isZero()
      ? Decimal.ZERO
      : result.benefit_plan_holdings.dividedBy(result.total_considered);
    return { ...result, percentage, significant: percentage.gte(threshold) };
  });
}

/** Benefit plan percentage of a vehicle across all of its tested classes (used for look-through). */
function aggregatePercentage(results: BenefitPlanClassResult[]): Decimal {
  const considered = Decimal.sum(results.map((r) => r.total_considered));
  if (considered.isZero()) return Decimal.ZERO;
  return Decimal.sum(results.map((r) => r.benefit_plan_holdings)).dividedBy(
    considered
  );
}
