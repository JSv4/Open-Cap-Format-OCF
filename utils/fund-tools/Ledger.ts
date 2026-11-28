import Decimal from "./Decimal.js";
import { compareDates } from "./Dates.js";
import FundPackage from "./FundPackage.js";
import {
  AllocationComponent,
  CapitalCallComponent,
  DistributionComponent,
  FundInterestAllocation,
  FundInterestCancellation,
  FundInterestCommitmentAdjustment,
  FundInterestContribution,
  FundInterestDefault,
  FundInterestDistribution,
  FundInterestIssuance,
  FundInterestTransfer,
  SECURITY_TRANSACTION_TYPES,
  Transaction,
} from "./Model.js";

export type LedgerEntryKind =
  | "CONTRIBUTION"
  | "DISTRIBUTION"
  | "ALLOCATION"
  | "DEFAULT";

export interface LedgerComponent {
  type: string;
  amount: Decimal;
  is_recallable: boolean;
  outside_commitment: boolean;
  portfolio_investment_id?: string;
  attributable_security_id?: string;
}

export interface LedgerEntry {
  kind: LedgerEntryKind;
  date: string;
  transaction_id: string;
  /** Fraction of the original transaction carried by this interest (1 unless inherited). */
  share: Decimal;
  /** Amount of the original transaction multiplied by `share`. */
  amount: Decimal;
  components: LedgerComponent[];
  capital_call_id?: string;
  fund_distribution_id?: string;
  /** Security the entry was inherited from through a transfer or partial cancellation. */
  inherited_from?: string;
}

export type InterestStatus = "OUTSTANDING" | "TRANSFERRED" | "CANCELLED";

export interface InterestLedger {
  security_id: string;
  issuance: FundInterestIssuance;
  commitment: Decimal;
  quantity?: Decimal;
  status: InterestStatus;
  status_date?: string;
  predecessor_security_id?: string;
  /** Fraction of the predecessor's history this interest inherited. */
  predecessor_share?: Decimal;
  successor_security_ids: string[];
  entries: LedgerEntry[];
}

export interface LedgerIssue {
  code: string;
  message: string;
  transaction_id?: string;
  security_id?: string;
}

export interface Ledger {
  as_of?: string;
  interests: Map<string, InterestLedger>;
  issues: LedgerIssue[];
}

/**
 * Same-day ordering: issuances (including those resulting from transfers)
 * first, then commitment changes, cash movements, allocations and finally
 * transfers and cancellations, so that a transfer carries every same-day
 * cash flow of the transferred interest.
 */
const SAME_DAY_PRIORITY: Record<string, number> = {
  TX_FUND_INTEREST_ISSUANCE: 0,
  TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT: 1,
  TX_FUND_CAPITAL_CALL: 2,
  TX_FUND_INTEREST_CONTRIBUTION: 3,
  TX_FUND_INTEREST_DEFAULT: 4,
  TX_FUND_DISTRIBUTION: 5,
  TX_FUND_INTEREST_DISTRIBUTION: 6,
  TX_FUND_INTEREST_ALLOCATION: 7,
  TX_FUND_INTEREST_TRANSFER: 8,
  TX_FUND_INTEREST_CANCELLATION: 9,
};

export function orderTransactions(transactions: Transaction[]): Transaction[] {
  return transactions
    .map((tx, index) => ({ tx, index }))
    .sort(
      (a, b) =>
        compareDates(a.tx.date, b.tx.date) ||
        (SAME_DAY_PRIORITY[a.tx.object_type] ?? 10) -
          (SAME_DAY_PRIORITY[b.tx.object_type] ?? 10) ||
        a.index - b.index
    )
    .map(({ tx }) => tx);
}

function callComponents(
  components: CapitalCallComponent[] | undefined
): LedgerComponent[] {
  return (components ?? []).map((c) => ({
    type: c.purpose,
    amount: Decimal.from(c.amount.amount),
    is_recallable: false,
    outside_commitment: c.outside_commitment === true,
    portfolio_investment_id: c.portfolio_investment_id,
  }));
}

function distributionComponents(
  components: DistributionComponent[] | undefined
): LedgerComponent[] {
  return (components ?? []).map((c) => ({
    type: c.distribution_type,
    amount: Decimal.from(c.amount.amount),
    is_recallable: c.is_recallable === true,
    outside_commitment: false,
    portfolio_investment_id: c.portfolio_investment_id,
    attributable_security_id: c.attributable_security_id,
  }));
}

function allocationComponents(
  components: AllocationComponent[]
): LedgerComponent[] {
  return components.map((c) => ({
    type: c.allocation_type,
    amount: Decimal.from(c.amount.amount),
    is_recallable: false,
    outside_commitment: false,
  }));
}

function scaleEntry(
  entry: LedgerEntry,
  share: Decimal,
  from: string
): LedgerEntry {
  return {
    ...entry,
    share: entry.share.times(share),
    amount: entry.amount.times(share),
    components: entry.components.map((c) => ({
      ...c,
      amount: c.amount.times(share),
    })),
    inherited_from: entry.inherited_from ?? from,
  };
}

/** Size used to apportion an interest's history: commitment, or quantity for zero-commitment interests. */
function sizeOf(interest: InterestLedger): Decimal {
  if (!interest.commitment.isZero()) return interest.commitment;
  return interest.quantity ?? Decimal.ONE;
}

/**
 * Replays a fund package's transactions (up to and including `asOf`) into a
 * ledger of every fund interest. Transfers and partial cancellations move a
 * pro rata share of the source interest's history to the resulting and
 * balance interests, so each interest's ledger is complete on its own.
 */
export function buildLedger(pkg: FundPackage, asOf?: string): Ledger {
  const interests = new Map<string, InterestLedger>();
  const issues: LedgerIssue[] = [];
  const transactions = orderTransactions(
    pkg.transactions.filter(
      (tx) =>
        SECURITY_TRANSACTION_TYPES.has(tx.object_type) &&
        (asOf === undefined || compareDates(tx.date, asOf) <= 0)
    )
  );

  const outstanding = (tx: Transaction & { security_id: string }) => {
    const interest = interests.get(tx.security_id);
    if (!interest) {
      issues.push({
        code: "UNKNOWN_SECURITY",
        message: `${tx.object_type} ${tx.id} references security ${tx.security_id}, which has not been issued`,
        transaction_id: tx.id,
        security_id: tx.security_id,
      });
      return undefined;
    }
    if (interest.status !== "OUTSTANDING") {
      issues.push({
        code: "SECURITY_NOT_OUTSTANDING",
        message: `${tx.object_type} ${tx.id} acts on security ${
          tx.security_id
        }, which was ${interest.status.toLowerCase()} on ${
          interest.status_date
        }`,
        transaction_id: tx.id,
        security_id: tx.security_id,
      });
      return undefined;
    }
    return interest;
  };

  const inherit = (
    source: InterestLedger,
    targetId: string,
    tx: Transaction
  ): InterestLedger | undefined => {
    const target = interests.get(targetId);
    if (!target) {
      issues.push({
        code: "UNKNOWN_SECURITY",
        message: `${tx.object_type} ${tx.id} references resulting security ${targetId}, which has not been issued`,
        transaction_id: tx.id,
        security_id: targetId,
      });
      return undefined;
    }
    const sourceSize = sizeOf(source);
    const share = sourceSize.isZero()
      ? Decimal.ZERO
      : sizeOf(target).dividedBy(sourceSize);
    target.entries.push(
      ...source.entries.map((e) => scaleEntry(e, share, source.security_id))
    );
    target.predecessor_security_id = source.security_id;
    target.predecessor_share = share;
    return target;
  };

  for (const tx of transactions) {
    switch (tx.object_type) {
      case "TX_FUND_INTEREST_ISSUANCE": {
        const issuance = tx as FundInterestIssuance;
        if (interests.has(issuance.security_id)) {
          issues.push({
            code: "DUPLICATE_SECURITY_ID",
            message: `Issuance ${issuance.id} reuses security_id ${issuance.security_id}`,
            transaction_id: issuance.id,
            security_id: issuance.security_id,
          });
          break;
        }
        interests.set(issuance.security_id, {
          security_id: issuance.security_id,
          issuance,
          commitment: Decimal.from(issuance.commitment_amount.amount),
          quantity:
            issuance.quantity === undefined
              ? undefined
              : Decimal.from(issuance.quantity),
          status: "OUTSTANDING",
          successor_security_ids: [],
          entries: [],
        });
        break;
      }
      case "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT": {
        const adjustment = tx as FundInterestCommitmentAdjustment;
        const interest = outstanding(adjustment);
        if (interest)
          interest.commitment = Decimal.from(
            adjustment.new_commitment_amount.amount
          );
        break;
      }
      case "TX_FUND_INTEREST_CONTRIBUTION": {
        const contribution = tx as FundInterestContribution;
        outstanding(contribution)?.entries.push({
          kind: "CONTRIBUTION",
          date: contribution.date,
          transaction_id: contribution.id,
          share: Decimal.ONE,
          amount: Decimal.from(contribution.amount.amount),
          components: callComponents(contribution.components),
          capital_call_id: contribution.capital_call_id,
        });
        break;
      }
      case "TX_FUND_INTEREST_DEFAULT": {
        const fundDefault = tx as FundInterestDefault;
        outstanding(fundDefault)?.entries.push({
          kind: "DEFAULT",
          date: fundDefault.date,
          transaction_id: fundDefault.id,
          share: Decimal.ONE,
          amount: Decimal.from(fundDefault.amount_in_default.amount),
          components: [],
          capital_call_id: fundDefault.capital_call_id,
        });
        break;
      }
      case "TX_FUND_INTEREST_DISTRIBUTION": {
        const distribution = tx as FundInterestDistribution;
        outstanding(distribution)?.entries.push({
          kind: "DISTRIBUTION",
          date: distribution.date,
          transaction_id: distribution.id,
          share: Decimal.ONE,
          amount: Decimal.from(distribution.amount.amount),
          components: distributionComponents(distribution.components),
          fund_distribution_id: distribution.fund_distribution_id,
        });
        break;
      }
      case "TX_FUND_INTEREST_ALLOCATION": {
        const allocation = tx as FundInterestAllocation;
        const components = allocationComponents(allocation.components);
        outstanding(allocation)?.entries.push({
          kind: "ALLOCATION",
          date: allocation.date,
          transaction_id: allocation.id,
          share: Decimal.ONE,
          amount: Decimal.sum(components.map((c) => c.amount)),
          components,
        });
        break;
      }
      case "TX_FUND_INTEREST_TRANSFER": {
        const transfer = tx as FundInterestTransfer;
        const source = outstanding(transfer);
        if (!source) break;
        const targets = [...transfer.resulting_security_ids];
        if (transfer.balance_security_id)
          targets.push(transfer.balance_security_id);
        for (const id of targets) inherit(source, id, transfer);
        source.status = "TRANSFERRED";
        source.status_date = transfer.date;
        source.successor_security_ids = targets;
        break;
      }
      case "TX_FUND_INTEREST_CANCELLATION": {
        const cancellation = tx as FundInterestCancellation;
        const source = outstanding(cancellation);
        if (!source) break;
        if (cancellation.balance_security_id) {
          inherit(source, cancellation.balance_security_id, cancellation);
          source.successor_security_ids = [cancellation.balance_security_id];
        }
        source.status = "CANCELLED";
        source.status_date = cancellation.date;
        break;
      }
      default:
        // Vesting transactions do not affect the economic ledger, but must
        // still reference an issued security.
        if (!interests.has(String(tx.security_id))) {
          issues.push({
            code: "UNKNOWN_SECURITY",
            message: `${tx.object_type} ${tx.id} references security ${String(
              tx.security_id
            )}, which has not been issued`,
            transaction_id: tx.id,
            security_id: String(tx.security_id),
          });
        }
    }
  }

  return { as_of: asOf, interests, issues };
}
