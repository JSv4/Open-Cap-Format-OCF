import FundPackage from "./FundPackage.js";
import { checkFundPackage } from "./Integrity.js";
import { OcfObject } from "./Model.js";
import { baseFundObjects, find } from "./testing/fixtures.js";

const usd = (amount: string) => ({ amount, currency: "USD" });

function issuesFor(objects: OcfObject[], asOf?: string) {
  return checkFundPackage(FundPackage.fromObjects(objects), { asOf });
}

function codes(objects: OcfObject[]) {
  return issuesFor(objects).map((i) => i.code);
}

type Mutation = (objects: OcfObject[]) => void;

const transferTo = (
  objects: OcfObject[],
  resulting: string,
  balance: string | undefined,
  moved: string
) => {
  objects.push(
    {
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: "iss-c",
      security_id: "sec-c",
      custom_id: "LP-3",
      date: "2024-09-30",
      stakeholder_id: "sh-b",
      fund_interest_class_id: "lp",
      commitment_amount: usd(resulting),
      security_law_exemptions: [],
    },
    ...(balance
      ? [
          {
            object_type: "TX_FUND_INTEREST_ISSUANCE",
            id: "iss-a2",
            security_id: "sec-a2",
            custom_id: "LP-1A",
            date: "2024-09-30",
            stakeholder_id: "sh-a",
            fund_interest_class_id: "lp",
            commitment_amount: usd(balance),
            security_law_exemptions: [],
          },
        ]
      : []),
    {
      object_type: "TX_FUND_INTEREST_TRANSFER",
      id: "trf-a",
      date: "2024-09-30",
      security_id: "sec-a",
      commitment_amount: usd(moved),
      resulting_security_ids: ["sec-c"],
      ...(balance ? { balance_security_id: "sec-a2" } : {}),
    }
  );
};

describe("checkFundPackage", () => {
  it("finds no issues in a consistent package", () => {
    expect(issuesFor(baseFundObjects())).toEqual([]);
  });

  const errorCases: [string, string, Mutation][] = [
    [
      "DUPLICATE_ID",
      "two objects share an id",
      (o) =>
        o.push({
          ...find(o, "sh-a"),
          name: { legal_name: "Copy" },
        } as OcfObject),
    ],
    [
      "UNKNOWN_REFERENCE",
      "a class points at a missing waterfall",
      (o) => (find(o, "lp").distribution_waterfall_id = "nope"),
    ],
    [
      "UNKNOWN_REFERENCE",
      "a closing lists a missing issuance",
      (o) => find(o, "closing-1").issuance_ids.push("iss-missing"),
    ],
    [
      "UNKNOWN_REFERENCE",
      "a contribution names a missing call",
      (o) => (find(o, "con-sec-a").capital_call_id = "call-9"),
    ],
    [
      "UNKNOWN_REFERENCE",
      "a side letter names a missing security",
      (o) =>
        o.push({
          object_type: "FUND_SIDE_LETTER",
          id: "sl",
          stakeholder_id: "sh-a",
          fund_entity_ids: ["fund"],
          security_ids: ["sec-z"],
          date: "2024-01-01",
          provisions: [{ provision_type: "OTHER", description: "x" }],
        }),
    ],
    [
      "SELF_RELATIONSHIP",
      "an entity relates to itself",
      (o) =>
        (find(o, "fund").relationships = [
          { relationship_type: "AFFILIATE_OF", related_fund_entity_id: "fund" },
        ]),
    ],
    [
      "RELATIONSHIP_CYCLE",
      "feeder relationships loop",
      (o) => {
        o.push({
          object_type: "FUND_ENTITY",
          id: "feeder",
          legal_name: "Feeder",
          entity_type: "FEEDER_FUND",
          legal_form: "LIMITED_PARTNERSHIP",
          country_of_formation: "KY",
          relationships: [
            {
              relationship_type: "FEEDER_INTO",
              related_fund_entity_id: "fund",
            },
          ],
        });
        find(o, "fund").relationships = [
          {
            relationship_type: "FEEDER_INTO",
            related_fund_entity_id: "feeder",
          },
        ];
      },
    ],
    [
      "WATERFALL_UNCAPPED_TIER_NOT_LAST",
      "an uncapped split is followed by another tier",
      (o) =>
        find(o, "wf").tiers.push({
          type: "CARRIED_INTEREST_SPLIT",
          carried_interest_percentage: "0.3",
        }),
    ],
    [
      "WATERFALL_CEILINGS_NOT_INCREASING",
      "split ceilings decrease",
      (o) => {
        find(o, "wf").tiers.splice(
          3,
          0,
          {
            type: "CARRIED_INTEREST_SPLIT",
            carried_interest_percentage: "0.2",
            ceiling: { metric: "MULTIPLE_OF_CONTRIBUTED_CAPITAL", value: "3" },
          },
          {
            type: "CARRIED_INTEREST_SPLIT",
            carried_interest_percentage: "0.25",
            ceiling: { metric: "MULTIPLE_OF_CONTRIBUTED_CAPITAL", value: "2" },
          }
        );
      },
    ],
    [
      "WATERFALL_CATCH_UP_INVALID",
      "the catch-up can never complete",
      (o) => (find(o, "wf").tiers[2].general_partner_percentage = "0.2"),
    ],
    [
      "FEE_PERIOD_START_DATE_MISSING",
      "a fee period starts on an unspecified date",
      (o) =>
        (find(o, "lp").management_fee_terms.periods[0].starts_on =
          "SPECIFIC_DATE"),
    ],
    [
      "COMPONENT_SUM_MISMATCH",
      "contribution components do not add up",
      (o) => (find(o, "con-sec-a").components[0].amount = usd("999999.99")),
    ],
    [
      "CURRENCY_MISMATCH",
      "a contribution is in the wrong currency",
      (o) => {
        const c = find(o, "con-sec-a");
        c.amount = { amount: "1000000", currency: "EUR" };
        c.components[0].amount = { amount: "1000000", currency: "EUR" };
      },
    ],
    [
      "SECURITY_EVENT_BEFORE_ISSUANCE",
      "a contribution predates the issuance",
      (o) => (find(o, "con-sec-a").date = "2023-12-31"),
    ],
    [
      "ENTITY_MISMATCH",
      "a contribution funds another vehicle's call",
      (o) => {
        o.push({
          object_type: "FUND_ENTITY",
          id: "other",
          legal_name: "Other Fund",
          entity_type: "PARALLEL_FUND",
          legal_form: "LIMITED_PARTNERSHIP",
          country_of_formation: "US",
        });
        find(o, "call-1").fund_entity_id = "other";
      },
    ],
    [
      "CONTRIBUTION_CLASS_NOT_CALLED",
      "the call excludes the contributor's class",
      (o) => (find(o, "call-1").fund_interest_class_ids = ["gpi"]),
    ],
    [
      "CALL_DUE_BEFORE_NOTICE",
      "the call is due before notice",
      (o) => (find(o, "call-1").due_date = "2024-01-15"),
    ],
    [
      "CONTRIBUTIONS_EXCEED_COMMITMENT",
      "an LP over-contributes",
      (o) => {
        const c = find(o, "con-sec-a");
        c.amount = usd("11000000");
        c.components[0].amount = usd("11000000");
      },
    ],
    [
      "TRANSFER_COMMITMENT_MISMATCH",
      "the transferee interest is the wrong size",
      (o) => transferTo(o, "2000000", "7500000", "2500000"),
    ],
    [
      "BALANCE_COMMITMENT_MISMATCH",
      "the balance interest is the wrong size",
      (o) => transferTo(o, "2500000", "7000000", "2500000"),
    ],
    [
      "COMMITMENT_MOVE_EXCEEDS_COMMITMENT",
      "more commitment is transferred than exists",
      (o) => transferTo(o, "12000000", undefined, "12000000"),
    ],
    [
      "TRANSFER_CLASS_MISMATCH",
      "the transferee interest is in another class",
      (o) => {
        transferTo(o, "2500000", "7500000", "2500000");
        find(o, "iss-c").fund_interest_class_id = "gpi";
      },
    ],
    [
      "SECURITY_NOT_OUTSTANDING",
      "a distribution is paid on a transferred interest",
      (o) => {
        transferTo(o, "2500000", "7500000", "2500000");
        o.push({
          object_type: "TX_FUND_INTEREST_DISTRIBUTION",
          id: "dis-late",
          date: "2024-12-31",
          security_id: "sec-a",
          amount: usd("1"),
        });
      },
    ],
    [
      "UNKNOWN_SECURITY",
      "a vesting event names an unissued security",
      (o) =>
        o.push({
          object_type: "TX_VESTING_START",
          id: "vs",
          date: "2024-01-01",
          security_id: "sec-nope",
          vesting_condition_id: "start",
        }),
    ],
    [
      "QUANTITY_EXCEEDS_AUTHORIZED",
      "more carry points are issued than authorized",
      (o) => {
        o.push({
          object_type: "FUND_INTEREST_CLASS",
          id: "pts",
          fund_entity_id: "gp",
          name: "Points",
          class_type: "CARRIED_INTEREST",
          currency: "USD",
          quantity_unit: "POINTS",
          authorized_quantity: "100",
        });
        for (const [id, q] of [
          ["p1", "60"],
          ["p2", "50"],
        ]) {
          o.push({
            object_type: "TX_FUND_INTEREST_ISSUANCE",
            id: `iss-${id}`,
            security_id: id,
            custom_id: id,
            date: "2024-01-01",
            stakeholder_id: "sh-a",
            fund_interest_class_id: "pts",
            commitment_amount: usd("0"),
            quantity: q,
            security_law_exemptions: [],
          });
        }
      },
    ],
  ];

  it.each(errorCases)("reports %s when %s", (code, _description, mutate) => {
    const objects = baseFundObjects();
    mutate(objects);
    const issues = issuesFor(objects);
    expect(issues.map((i) => i.code)).toContain(code);
    expect(issues.find((i) => i.code === code)!.severity).toEqual("ERROR");
  });

  const warningCases: [string, string, Mutation][] = [
    [
      "CAPITAL_CALL_UNRECONCILED",
      "contributions fall short of the call",
      (o) => {
        find(o, "call-1").amount = usd("5000000");
        find(o, "call-1").components[0].amount = usd("5000000");
      },
    ],
    [
      "DISTRIBUTION_UNRECONCILED",
      "interest distributions do not add up",
      (o) => o.splice(o.indexOf(find(o, "dis-sec-b")), 1),
    ],
    [
      "PREFERRED_RETURN_COMPOUNDING_PERIOD_MISSING",
      "a compounding hurdle has no period",
      (o) => delete find(o, "wf").tiers[1].compounding_period,
    ],
    [
      "HOLDER_RELATIONSHIP_MISSING",
      "a structure vehicle holds an unrelated interest",
      (o) => (find(o, "gp").relationships = []),
    ],
    [
      "COMMITMENT_BELOW_MINIMUM",
      "a closing admits an undersized LP",
      (o) => (find(o, "iss-a").commitment_amount = usd("900000")),
    ],
    [
      "HARD_CAP_EXCEEDED",
      "commitments exceed the hard cap",
      (o) => (find(o, "fund").fund_terms.hard_cap = usd("40000000")),
    ],
    [
      "BENEFIT_PLAN_INVESTOR_THRESHOLD",
      "benefit plan investors reach 25%",
      (o) =>
        (find(o, "iss-b").investor_profile.is_benefit_plan_investor = true),
    ],
  ];

  it.each(warningCases)("warns %s when %s", (code, _description, mutate) => {
    const objects = baseFundObjects();
    mutate(objects);
    const issues = issuesFor(objects);
    const issue = issues.find((i) => i.code === code);
    expect(issue).toBeDefined();
    expect(issue!.severity).toEqual("WARNING");
    expect(issues.filter((i) => i.severity === "ERROR")).toEqual([]);
  });

  it("only considers transactions up to the as-of date", () => {
    const objects = baseFundObjects();
    find(objects, "dis-sec-a").date = "2025-01-15";
    expect(codes(objects)).not.toContain("DISTRIBUTION_UNRECONCILED");
    expect(issuesFor(objects, "2024-12-31").map((i) => i.code)).toContain(
      "DISTRIBUTION_UNRECONCILED"
    );
  });
});
