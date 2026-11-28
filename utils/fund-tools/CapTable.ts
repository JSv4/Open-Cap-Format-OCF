import Decimal from "./Decimal.js";
import FundPackage from "./FundPackage.js";
import {
  InterestLedger,
  InterestStatus,
  Ledger,
  LedgerIssue,
  buildLedger,
} from "./Ledger.js";

export interface PositionFigures {
  /** Current capital commitment. */
  commitment: Decimal;
  /** All capital contributed, including amounts paid outside the commitment. */
  contributed: Decimal;
  /** Contributions paid in addition to the commitment (e.g. late-closing interest). */
  contributed_outside_commitment: Decimal;
  /** Gross distributions received, before withholding. */
  distributed: Decimal;
  /** Distributions that may be recalled; these are added back to the unfunded commitment. */
  recallable_distributions: Decimal;
  /** Late-closing interest received from subsequent-closing investors. */
  late_closing_interest_received: Decimal;
  /** commitment - (contributed - contributed_outside_commitment) + recallable_distributions. */
  unfunded_commitment: Decimal;
  /** Net income, gain, loss, fees and expenses allocated to the capital account. */
  net_allocations: Decimal;
  /**
   * Simplified capital account roll-forward: contributions toward the
   * commitment + net allocations - distributions. Late-closing interest paid
   * and received passes between partners and is excluded.
   */
  capital_account: Decimal;
  /** Amounts called but not funded. */
  defaulted: Decimal;
}

export interface InterestPosition extends PositionFigures {
  security_id: string;
  custom_id: string;
  stakeholder_id: string;
  stakeholder_name?: string;
  fund_entity_id?: string;
  fund_interest_class_id: string;
  class_type?: string;
  currency: string;
  quantity?: Decimal;
  status: InterestStatus;
  /** Share of the vehicle's outstanding commitments, or undefined if the vehicle has none. */
  commitment_percentage?: Decimal;
}

export interface EntityCapTable {
  fund_entity_id: string;
  legal_name: string;
  interests: InterestPosition[];
  /** Totals across outstanding interests. */
  totals: PositionFigures;
  /** Totals across outstanding interests, by fund interest class id. */
  totals_by_class: Record<string, PositionFigures>;
}

export interface FundCapTable {
  as_of?: string;
  entities: EntityCapTable[];
  issues: LedgerIssue[];
  ledger: Ledger;
}

export interface CapTableOptions {
  asOf?: string;
  /** Include transferred and cancelled interests in `interests` (never in totals). */
  includeClosed?: boolean;
}

function zeroFigures(): PositionFigures {
  return {
    commitment: Decimal.ZERO,
    contributed: Decimal.ZERO,
    contributed_outside_commitment: Decimal.ZERO,
    distributed: Decimal.ZERO,
    recallable_distributions: Decimal.ZERO,
    late_closing_interest_received: Decimal.ZERO,
    unfunded_commitment: Decimal.ZERO,
    net_allocations: Decimal.ZERO,
    capital_account: Decimal.ZERO,
    defaulted: Decimal.ZERO,
  };
}

function addFigures(a: PositionFigures, b: PositionFigures): PositionFigures {
  const result = zeroFigures();
  for (const key of Object.keys(result) as (keyof PositionFigures)[]) {
    result[key] = a[key].plus(b[key]);
  }
  return result;
}

/** Computes the cash and capital account position of a single interest from its ledger. */
export function positionFigures(interest: InterestLedger): PositionFigures {
  const figures = zeroFigures();
  figures.commitment = interest.commitment;
  for (const entry of interest.entries) {
    switch (entry.kind) {
      case "CONTRIBUTION":
        figures.contributed = figures.contributed.plus(entry.amount);
        for (const c of entry.components) {
          if (c.outside_commitment) {
            figures.contributed_outside_commitment =
              figures.contributed_outside_commitment.plus(c.amount);
          }
        }
        break;
      case "DISTRIBUTION":
        figures.distributed = figures.distributed.plus(entry.amount);
        for (const c of entry.components) {
          if (c.is_recallable) {
            figures.recallable_distributions =
              figures.recallable_distributions.plus(c.amount);
          }
          if (c.type === "LATE_CLOSING_INTEREST") {
            figures.late_closing_interest_received =
              figures.late_closing_interest_received.plus(c.amount);
          }
        }
        break;
      case "ALLOCATION":
        figures.net_allocations = figures.net_allocations.plus(entry.amount);
        break;
      case "DEFAULT":
        figures.defaulted = figures.defaulted.plus(entry.amount);
        break;
    }
  }
  const contributedTowardCommitment = figures.contributed.minus(
    figures.contributed_outside_commitment
  );
  figures.unfunded_commitment = figures.commitment
    .minus(contributedTowardCommitment)
    .plus(figures.recallable_distributions);
  figures.capital_account = contributedTowardCommitment
    .plus(figures.net_allocations)
    .minus(figures.distributed.minus(figures.late_closing_interest_received));
  return figures;
}

/**
 * Builds the cap table of every vehicle in a fund package: each interest's
 * commitment, contributions, unfunded commitment, distributions and capital
 * account, with vehicle and class totals.
 */
export function buildCapTable(
  pkg: FundPackage,
  options: CapTableOptions = {}
): FundCapTable {
  const ledger = buildLedger(pkg, options.asOf);
  const byEntity = new Map<string, InterestPosition[]>();

  for (const interest of ledger.interests.values()) {
    const interestClass = pkg.classes.get(
      interest.issuance.fund_interest_class_id
    );
    const entityId = interestClass?.fund_entity_id ?? "";
    const position: InterestPosition = {
      security_id: interest.security_id,
      custom_id: interest.issuance.custom_id,
      stakeholder_id: interest.issuance.stakeholder_id,
      stakeholder_name: pkg.stakeholders.get(interest.issuance.stakeholder_id)
        ?.name?.legal_name,
      fund_entity_id: interestClass?.fund_entity_id,
      fund_interest_class_id: interest.issuance.fund_interest_class_id,
      class_type: interestClass?.class_type,
      currency:
        interestClass?.currency ?? interest.issuance.commitment_amount.currency,
      quantity: interest.quantity,
      status: interest.status,
      ...positionFigures(interest),
    };
    if (!byEntity.has(entityId)) byEntity.set(entityId, []);
    byEntity.get(entityId)!.push(position);
  }

  const entities: EntityCapTable[] = [];
  for (const entity of pkg.entities.values()) {
    const positions = byEntity.get(entity.id) ?? [];
    const outstanding = positions.filter((p) => p.status === "OUTSTANDING");
    const totals = outstanding.reduce(
      (acc, p) => addFigures(acc, p),
      zeroFigures()
    );
    const totalsByClass: Record<string, PositionFigures> = {};
    for (const p of outstanding) {
      totalsByClass[p.fund_interest_class_id] = addFigures(
        totalsByClass[p.fund_interest_class_id] ?? zeroFigures(),
        p
      );
    }
    for (const p of outstanding) {
      p.commitment_percentage = totals.commitment.isZero()
        ? undefined
        : p.commitment.dividedBy(totals.commitment);
    }
    if (positions.length === 0 && !entity.fund_terms) continue;
    entities.push({
      fund_entity_id: entity.id,
      legal_name: entity.legal_name,
      interests: options.includeClosed ? positions : outstanding,
      totals,
      totals_by_class: totalsByClass,
    });
  }

  return { as_of: options.asOf, entities, issues: ledger.issues, ledger };
}
