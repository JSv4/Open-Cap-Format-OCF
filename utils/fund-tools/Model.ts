/**
 * TypeScript shapes for the OCF fund objects used by fund-tools. Property
 * names match the JSON schemas in /schema exactly; only the properties the
 * tools read are typed; everything else passes through untouched.
 */

export interface Monetary {
  amount: string;
  currency: string;
}

export interface OcfObject {
  id: string;
  object_type: string;
  comments?: string[];
  [key: string]: unknown;
}

export interface FundEntityRelationship {
  relationship_type: string;
  related_fund_entity_id: string;
  effective_date?: string;
}

export interface FundTerms {
  strategy?: string;
  vintage_year?: number;
  target_commitments?: Monetary;
  hard_cap?: Monetary;
  minimum_commitment?: Monetary;
  key_person_stakeholder_ids?: string[];
  [key: string]: unknown;
}

export interface FundEntity extends OcfObject {
  object_type: "FUND_ENTITY";
  legal_name: string;
  entity_type: string;
  legal_form: string;
  country_of_formation: string;
  base_currency?: string;
  relationships?: FundEntityRelationship[];
  stakeholder_id?: string;
  fund_terms?: FundTerms;
}

export interface ManagementFeePeriod {
  rate: string;
  basis: string;
  starts_on: string;
  start_date?: string;
  annual_rate_reduction?: string;
}

export interface ManagementFeeTerms {
  periods: ManagementFeePeriod[];
  payment_frequency?: string;
  paid_in_advance?: boolean;
  offset_percentage?: string;
}

export interface FundInterestClass extends OcfObject {
  object_type: "FUND_INTEREST_CLASS";
  fund_entity_id: string;
  name: string;
  class_type:
    | "LIMITED_PARTNER"
    | "GENERAL_PARTNER"
    | "CARRIED_INTEREST"
    | "OTHER";
  currency: string;
  quantity_unit?: string;
  authorized_quantity?: string;
  minimum_commitment?: Monetary;
  management_fee_terms?: ManagementFeeTerms;
  distribution_waterfall_id?: string;
}

export interface ReturnOfCapitalTier {
  type: "RETURN_OF_CAPITAL";
  basis: "ALL_CONTRIBUTED_CAPITAL" | "REALIZED_INVESTMENT_CAPITAL";
  includes_fees_and_expenses?: boolean;
  description?: string;
}

export interface PreferredReturnTier {
  type: "PREFERRED_RETURN";
  rate: string;
  compounding_type: "SIMPLE" | "COMPOUNDING";
  compounding_period?:
    | "DAILY"
    | "MONTHLY"
    | "QUARTERLY"
    | "SEMI_ANNUAL"
    | "ANNUAL";
  day_count_convention?: "ACTUAL_365" | "30_360";
  description?: string;
}

export interface CatchUpTier {
  type: "CATCH_UP";
  general_partner_percentage: string;
  target_carried_interest_percentage: string;
  description?: string;
}

export interface FundWaterfallCeiling {
  metric: "MULTIPLE_OF_CONTRIBUTED_CAPITAL" | "INTERNAL_RATE_OF_RETURN";
  value: string;
}

export interface CarriedInterestSplitTier {
  type: "CARRIED_INTEREST_SPLIT";
  carried_interest_percentage: string;
  ceiling?: FundWaterfallCeiling;
  description?: string;
}

export interface CustomWaterfallTier {
  type: "CUSTOM";
  custom_tier_description: string;
  description?: string;
}

export type WaterfallTier =
  | ReturnOfCapitalTier
  | PreferredReturnTier
  | CatchUpTier
  | CarriedInterestSplitTier
  | CustomWaterfallTier;

export interface FundDistributionWaterfall extends OcfObject {
  object_type: "FUND_DISTRIBUTION_WATERFALL";
  name: string;
  waterfall_type: "WHOLE_FUND" | "DEAL_BY_DEAL";
  tiers: WaterfallTier[];
  carried_interest_recipient_fund_entity_id?: string;
}

export interface FundSideLetterProvision {
  provision_type: string;
  description: string;
  management_fee_rate?: string;
  carried_interest_percentage?: string;
}

export interface FundSideLetter extends OcfObject {
  object_type: "FUND_SIDE_LETTER";
  stakeholder_id: string;
  fund_entity_ids: string[];
  security_ids?: string[];
  date: string;
  provisions: FundSideLetterProvision[];
}

export interface FundPortfolioParticipation {
  fund_entity_id: string;
  cost: Monetary;
  percentage?: string;
}

export interface FundPortfolioInvestment extends OcfObject {
  object_type: "FUND_PORTFOLIO_INVESTMENT";
  name: string;
  portfolio_company_legal_name: string;
  initial_investment_date: string;
  participations: FundPortfolioParticipation[];
}

export interface Stakeholder extends OcfObject {
  object_type: "STAKEHOLDER";
  name: { legal_name: string };
  stakeholder_type: string;
}

export interface Financing extends OcfObject {
  object_type: "FINANCING";
  name: string;
  issuance_ids: string[];
  date: string;
}

export interface FundInvestorProfile {
  investor_type: string;
  regulatory_statuses?: string[];
  is_benefit_plan_investor?: boolean;
  is_tax_exempt?: boolean;
  tax_jurisdiction?: string;
}

export interface CapitalCallComponent {
  purpose: string;
  amount: Monetary;
  portfolio_investment_id?: string;
  outside_commitment?: boolean;
}

export interface DistributionComponent {
  distribution_type: string;
  amount: Monetary;
  is_recallable?: boolean;
  is_in_kind?: boolean;
  portfolio_investment_id?: string;
  attributable_security_id?: string;
}

export interface AllocationComponent {
  allocation_type: string;
  amount: Monetary;
}

export interface Transaction extends OcfObject {
  date: string;
}

export interface SecurityTransaction extends Transaction {
  security_id: string;
}

export interface FundEntityTransaction extends Transaction {
  fund_entity_id: string;
}

export interface FundInterestIssuance extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_ISSUANCE";
  custom_id: string;
  stakeholder_id: string;
  fund_interest_class_id: string;
  commitment_amount: Monetary;
  quantity?: string;
  investor_profile?: FundInvestorProfile;
  vesting_terms_id?: string;
}

export interface FundInterestTransfer extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_TRANSFER";
  commitment_amount: Monetary;
  resulting_security_ids: string[];
  balance_security_id?: string;
  purchase_price?: Monetary;
}

export interface FundInterestCancellation extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_CANCELLATION";
  commitment_amount: Monetary;
  balance_security_id?: string;
  reason_text: string;
}

export interface FundInterestCommitmentAdjustment extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT";
  new_commitment_amount: Monetary;
}

export interface FundCapitalCall extends FundEntityTransaction {
  object_type: "TX_FUND_CAPITAL_CALL";
  call_number?: number;
  due_date: string;
  amount: Monetary;
  components?: CapitalCallComponent[];
  fund_interest_class_ids?: string[];
}

export interface FundInterestContribution extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_CONTRIBUTION";
  capital_call_id?: string;
  amount: Monetary;
  components?: CapitalCallComponent[];
}

export interface FundDistribution extends FundEntityTransaction {
  object_type: "TX_FUND_DISTRIBUTION";
  distribution_number?: number;
  amount: Monetary;
  components?: DistributionComponent[];
}

export interface FundInterestDistribution extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_DISTRIBUTION";
  fund_distribution_id?: string;
  amount: Monetary;
  components?: DistributionComponent[];
  withholding_amount?: Monetary;
}

export interface FundInterestDefault extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_DEFAULT";
  capital_call_id: string;
  amount_in_default: Monetary;
  remedies?: string[];
}

export interface FundInterestAllocation extends SecurityTransaction {
  object_type: "TX_FUND_INTEREST_ALLOCATION";
  period_start_date: string;
  components: AllocationComponent[];
}

export interface FundLifecycleEvent extends FundEntityTransaction {
  object_type: "TX_FUND_LIFECYCLE_EVENT";
  event_type: string;
  new_term_end_date?: string;
}

export type FundTransaction =
  | FundInterestIssuance
  | FundInterestTransfer
  | FundInterestCancellation
  | FundInterestCommitmentAdjustment
  | FundCapitalCall
  | FundInterestContribution
  | FundDistribution
  | FundInterestDistribution
  | FundInterestDefault
  | FundInterestAllocation
  | FundLifecycleEvent;

/** Transaction object types that act on a single fund interest (security). */
export const SECURITY_TRANSACTION_TYPES = new Set([
  "TX_FUND_INTEREST_ISSUANCE",
  "TX_FUND_INTEREST_TRANSFER",
  "TX_FUND_INTEREST_CANCELLATION",
  "TX_FUND_INTEREST_COMMITMENT_ADJUSTMENT",
  "TX_FUND_INTEREST_CONTRIBUTION",
  "TX_FUND_INTEREST_DISTRIBUTION",
  "TX_FUND_INTEREST_DEFAULT",
  "TX_FUND_INTEREST_ALLOCATION",
  "TX_VESTING_START",
  "TX_VESTING_EVENT",
  "TX_VESTING_ACCELERATION",
]);

/** Transaction object types that act on a fund vehicle as a whole. */
export const ENTITY_TRANSACTION_TYPES = new Set([
  "TX_FUND_CAPITAL_CALL",
  "TX_FUND_DISTRIBUTION",
  "TX_FUND_LIFECYCLE_EVENT",
]);

export function isTransaction(object: OcfObject): object is Transaction {
  return object.object_type.startsWith("TX_");
}
