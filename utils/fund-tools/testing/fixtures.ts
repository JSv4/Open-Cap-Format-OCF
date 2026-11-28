import { OcfObject } from "../Model.js";

/**
 * A small but complete fund package used by unit tests: one main fund with
 * a general partner, an LP class subject to an 8% hurdle / full catch-up /
 * 20% carry waterfall, two LPs and the GP admitted at a closing, one capital
 * call (fully funded) and one recallable distribution.
 *
 * Every call returns fresh objects, so tests can mutate them freely.
 */
export function baseFundObjects(): OcfObject[] {
  const usd = (amount: string) => ({ amount, currency: "USD" });
  const exemptions = [
    { description: "Rule 506(b) of Regulation D", jurisdiction: "US" },
  ];
  return [
    {
      object_type: "FUND_ENTITY",
      id: "fund",
      legal_name: "Example Fund I, L.P.",
      entity_type: "MAIN_FUND",
      legal_form: "LIMITED_PARTNERSHIP",
      country_of_formation: "US",
      base_currency: "USD",
      fund_terms: {
        hard_cap: usd("100000000"),
        minimum_commitment: usd("1000000"),
      },
    },
    {
      object_type: "FUND_ENTITY",
      id: "gp",
      legal_name: "Example GP I, LLC",
      entity_type: "GENERAL_PARTNER",
      legal_form: "LIMITED_LIABILITY_COMPANY",
      country_of_formation: "US",
      base_currency: "USD",
      relationships: [
        {
          relationship_type: "GENERAL_PARTNER_OF",
          related_fund_entity_id: "fund",
        },
      ],
      stakeholder_id: "sh-gp",
    },
    {
      object_type: "FUND_DISTRIBUTION_WATERFALL",
      id: "wf",
      name: "Waterfall",
      waterfall_type: "WHOLE_FUND",
      tiers: [
        { type: "RETURN_OF_CAPITAL", basis: "ALL_CONTRIBUTED_CAPITAL" },
        {
          type: "PREFERRED_RETURN",
          rate: "0.08",
          compounding_type: "COMPOUNDING",
          compounding_period: "ANNUAL",
        },
        {
          type: "CATCH_UP",
          general_partner_percentage: "1",
          target_carried_interest_percentage: "0.2",
        },
        { type: "CARRIED_INTEREST_SPLIT", carried_interest_percentage: "0.2" },
      ],
      carried_interest_recipient_fund_entity_id: "gp",
    },
    {
      object_type: "FUND_INTEREST_CLASS",
      id: "lp",
      fund_entity_id: "fund",
      name: "Limited Partner Interests",
      class_type: "LIMITED_PARTNER",
      currency: "USD",
      management_fee_terms: {
        periods: [
          {
            rate: "0.02",
            basis: "COMMITTED_CAPITAL",
            starts_on: "INITIAL_CLOSING",
          },
        ],
      },
      distribution_waterfall_id: "wf",
    },
    {
      object_type: "FUND_INTEREST_CLASS",
      id: "gpi",
      fund_entity_id: "fund",
      name: "General Partner Interest",
      class_type: "GENERAL_PARTNER",
      currency: "USD",
    },
    {
      object_type: "STAKEHOLDER",
      id: "sh-a",
      name: { legal_name: "Investor A" },
      stakeholder_type: "INSTITUTION",
    },
    {
      object_type: "STAKEHOLDER",
      id: "sh-b",
      name: { legal_name: "Investor B" },
      stakeholder_type: "INSTITUTION",
    },
    {
      object_type: "STAKEHOLDER",
      id: "sh-gp",
      name: { legal_name: "Example GP I, LLC" },
      stakeholder_type: "INSTITUTION",
    },
    {
      object_type: "FINANCING",
      id: "closing-1",
      name: "Initial Closing",
      date: "2024-01-01",
      issuance_ids: ["iss-a", "iss-b", "iss-gp"],
    },
    {
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: "iss-a",
      security_id: "sec-a",
      custom_id: "LP-1",
      date: "2024-01-01",
      stakeholder_id: "sh-a",
      fund_interest_class_id: "lp",
      commitment_amount: usd("10000000"),
      investor_profile: {
        investor_type: "CORPORATE_PENSION",
        is_benefit_plan_investor: true,
      },
      security_law_exemptions: exemptions,
    },
    {
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: "iss-b",
      security_id: "sec-b",
      custom_id: "LP-2",
      date: "2024-01-01",
      stakeholder_id: "sh-b",
      fund_interest_class_id: "lp",
      commitment_amount: usd("31000000"),
      investor_profile: {
        investor_type: "ENDOWMENT",
        is_benefit_plan_investor: false,
      },
      security_law_exemptions: exemptions,
    },
    {
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: "iss-gp",
      security_id: "sec-gp",
      custom_id: "GP-1",
      date: "2024-01-01",
      stakeholder_id: "sh-gp",
      fund_interest_class_id: "gpi",
      commitment_amount: usd("400000"),
      investor_profile: { investor_type: "SPONSOR" },
      security_law_exemptions: exemptions,
    },
    {
      object_type: "TX_FUND_CAPITAL_CALL",
      id: "call-1",
      date: "2024-02-01",
      fund_entity_id: "fund",
      call_number: 1,
      due_date: "2024-02-15",
      amount: usd("4140000"),
      components: [{ purpose: "INVESTMENT", amount: usd("4140000") }],
      fund_interest_class_ids: ["lp", "gpi"],
    },
    ...[
      ["sec-a", "1000000"],
      ["sec-b", "3100000"],
      ["sec-gp", "40000"],
    ].map(([security_id, amount]) => ({
      object_type: "TX_FUND_INTEREST_CONTRIBUTION",
      id: `con-${security_id}`,
      date: "2024-02-15",
      security_id,
      capital_call_id: "call-1",
      amount: usd(amount),
      components: [{ purpose: "INVESTMENT", amount: usd(amount) }],
    })),
    {
      object_type: "TX_FUND_DISTRIBUTION",
      id: "dist-1",
      date: "2024-06-30",
      fund_entity_id: "fund",
      amount: usd("414000"),
      components: [
        {
          distribution_type: "RETURN_OF_CAPITAL",
          amount: usd("414000"),
          is_recallable: true,
        },
      ],
    },
    ...[
      ["sec-a", "100000"],
      ["sec-b", "310000"],
      ["sec-gp", "4000"],
    ].map(([security_id, amount]) => ({
      object_type: "TX_FUND_INTEREST_DISTRIBUTION",
      id: `dis-${security_id}`,
      date: "2024-06-30",
      security_id,
      fund_distribution_id: "dist-1",
      amount: usd(amount),
      components: [
        {
          distribution_type: "RETURN_OF_CAPITAL",
          amount: usd(amount),
          is_recallable: true,
        },
      ],
    })),
  ];
}

/** Returns the object with the given id, for in-place mutation in tests. */
export function find(
  objects: OcfObject[],
  id: string
): OcfObject & Record<string, any> {
  const object = objects.find((o) => o.id === id);
  if (!object) throw new Error(`Fixture has no object ${id}`);
  return object as OcfObject & Record<string, any>;
}
