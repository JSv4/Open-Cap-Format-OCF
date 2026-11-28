import { benefitPlanInvestorTest } from "./Compliance.js";
import Decimal from "./Decimal.js";
import FundPackage from "./FundPackage.js";
import { OcfObject } from "./Model.js";
import { baseFundObjects, find } from "./testing/fixtures.js";

const usd = (amount: string) => ({ amount, currency: "USD" });

/** Adds a Cayman feeder holding `feederCommitment` in the main fund, with its own investors. */
function withFeeder(
  objects: OcfObject[],
  feederCommitment: string,
  feederInvestors: [string, string, boolean][]
) {
  objects.push(
    {
      object_type: "FUND_ENTITY",
      id: "feeder",
      legal_name: "Example Fund I (Cayman) Feeder, L.P.",
      entity_type: "FEEDER_FUND",
      legal_form: "LIMITED_PARTNERSHIP",
      country_of_formation: "KY",
      relationships: [
        { relationship_type: "FEEDER_INTO", related_fund_entity_id: "fund" },
      ],
      stakeholder_id: "sh-feeder",
    },
    {
      object_type: "FUND_INTEREST_CLASS",
      id: "feeder-lp",
      fund_entity_id: "feeder",
      name: "LP Interests",
      class_type: "LIMITED_PARTNER",
      currency: "USD",
    },
    {
      object_type: "STAKEHOLDER",
      id: "sh-feeder",
      name: { legal_name: "Feeder" },
      stakeholder_type: "INSTITUTION",
    },
    {
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: "iss-feeder",
      security_id: "sec-feeder",
      custom_id: "LP-F",
      date: "2024-01-01",
      stakeholder_id: "sh-feeder",
      fund_interest_class_id: "lp",
      commitment_amount: usd(feederCommitment),
      security_law_exemptions: [],
    },
    ...feederInvestors.map(([id, commitment, bpi]) => ({
      object_type: "TX_FUND_INTEREST_ISSUANCE",
      id: `iss-${id}`,
      security_id: `sec-${id}`,
      custom_id: id,
      date: "2024-01-01",
      stakeholder_id: "sh-a",
      fund_interest_class_id: "feeder-lp",
      commitment_amount: usd(commitment),
      investor_profile: {
        investor_type: "OTHER",
        is_benefit_plan_investor: bpi,
      },
      security_law_exemptions: [],
    }))
  );
}

function lpClassResult(objects: OcfObject[], options = {}) {
  const results = benefitPlanInvestorTest(
    FundPackage.fromObjects(objects),
    "fund",
    options
  );
  return results.find((r) => r.fund_interest_class_id === "lp")!;
}

describe("benefitPlanInvestorTest", () => {
  it("measures benefit plan holdings of each LP class by commitment", () => {
    const result = lpClassResult(baseFundObjects());
    expect(result.benefit_plan_holdings.toFixed(2)).toEqual("10000000.00");
    expect(result.total_considered.toFixed(2)).toEqual("41000000.00");
    expect(result.percentage.toFixed(4)).toEqual("0.2439");
    expect(result.significant).toBe(false);
  });

  it("does not test general partner or carried interest classes", () => {
    const results = benefitPlanInvestorTest(
      FundPackage.fromObjects(baseFundObjects()),
      "fund"
    );
    expect(results.map((r) => r.fund_interest_class_id)).toEqual(["lp"]);
  });

  it("disregards non-plan sponsor holdings but counts sponsor benefit plans", () => {
    const objects = baseFundObjects();
    find(objects, "iss-b").investor_profile = { investor_type: "SPONSOR" };
    let result = lpClassResult(objects);
    expect(result.excluded_sponsor_holdings.toFixed(2)).toEqual("31000000.00");
    expect(result.percentage.toNumeric()).toEqual("1");

    find(objects, "iss-b").investor_profile = {
      investor_type: "SPONSOR",
      is_benefit_plan_investor: true,
    };
    result = lpClassResult(objects);
    expect(result.excluded_sponsor_holdings.isZero()).toBe(true);
    expect(result.benefit_plan_holdings.toFixed(2)).toEqual("41000000.00");
  });

  it("looks through a feeder that is itself plan assets, to the extent of its plan percentage", () => {
    const objects = baseFundObjects();
    // Feeder: 30% benefit plan investors => plan assets; counts as 30% of its 9,000,000
    withFeeder(objects, "9000000", [
      ["f1", "3000000", true],
      ["f2", "7000000", false],
    ]);
    const result = lpClassResult(objects);
    expect(result.total_considered.toFixed(2)).toEqual("50000000.00");
    expect(result.benefit_plan_holdings.toFixed(2)).toEqual("12700000.00");
    expect(result.significant).toBe(true);
  });

  it("treats a feeder below the threshold as a non-plan investor", () => {
    const objects = baseFundObjects();
    withFeeder(objects, "9000000", [
      ["f1", "2000000", true],
      ["f2", "8000000", false],
    ]);
    const result = lpClassResult(objects);
    expect(result.benefit_plan_holdings.toFixed(2)).toEqual("10000000.00");
    expect(result.total_considered.toFixed(2)).toEqual("50000000.00");
  });

  it("supports a capital account basis and a custom threshold", () => {
    const result = lpClassResult(baseFundObjects(), {
      basis: "CAPITAL_ACCOUNT",
      threshold: Decimal.from("0.2"),
    });
    // Capital accounts: A 900,000; B 2,790,000
    expect(result.benefit_plan_holdings.toFixed(2)).toEqual("900000.00");
    expect(result.total_considered.toFixed(2)).toEqual("3690000.00");
    expect(result.significant).toBe(true);
  });

  it("rejects circular holding structures", () => {
    const objects = baseFundObjects();
    withFeeder(objects, "9000000", [["f1", "1000000", false]]);
    find(objects, "fund").stakeholder_id = "sh-fund";
    objects.push(
      {
        object_type: "STAKEHOLDER",
        id: "sh-fund",
        name: { legal_name: "Fund" },
        stakeholder_type: "INSTITUTION",
      },
      {
        object_type: "TX_FUND_INTEREST_ISSUANCE",
        id: "iss-loop",
        security_id: "sec-loop",
        custom_id: "LOOP",
        date: "2024-01-01",
        stakeholder_id: "sh-fund",
        fund_interest_class_id: "feeder-lp",
        commitment_amount: usd("1"),
        security_law_exemptions: [],
      }
    );
    expect(() =>
      benefitPlanInvestorTest(FundPackage.fromObjects(objects), "fund")
    ).toThrow(/Circular/);
  });
});
