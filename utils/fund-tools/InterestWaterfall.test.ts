import FundPackage from "./FundPackage.js";
import {
  interestWaterfallInput,
  runInterestWaterfall,
  sideLetterOverrides,
} from "./InterestWaterfall.js";
import { buildLedger } from "./Ledger.js";
import { OcfObject } from "./Model.js";
import { baseFundObjects, find } from "./testing/fixtures.js";

const usd = (amount: string) => ({ amount, currency: "USD" });

function sideLetter(
  id: string,
  date: string,
  provisions: object[],
  extra: object = {}
): OcfObject {
  return {
    object_type: "FUND_SIDE_LETTER",
    id,
    stakeholder_id: "sh-a",
    fund_entity_ids: ["fund"],
    date,
    provisions,
    ...extra,
  };
}

describe("sideLetterOverrides", () => {
  it("applies the most recent override for each term", () => {
    const objects = baseFundObjects();
    objects.push(
      sideLetter("sl-2", "2024-06-01", [
        {
          provision_type: "CARRIED_INTEREST_DISCOUNT",
          description: "15%",
          carried_interest_percentage: "0.15",
        },
      ]),
      sideLetter("sl-1", "2024-01-01", [
        {
          provision_type: "CARRIED_INTEREST_DISCOUNT",
          description: "17.5%",
          carried_interest_percentage: "0.175",
        },
        {
          provision_type: "MANAGEMENT_FEE_DISCOUNT",
          description: "1.5%",
          management_fee_rate: "0.015",
        },
      ])
    );
    const overrides = sideLetterOverrides(
      FundPackage.fromObjects(objects),
      "sec-a"
    );
    expect(overrides.side_letter_ids).toEqual(["sl-1", "sl-2"]);
    expect(overrides.carried_interest_percentage!.toNumeric()).toEqual("0.15");
    expect(overrides.management_fee_rate!.toNumeric()).toEqual("0.015");
  });

  it("ignores side letters scoped to other interests or vehicles", () => {
    const objects = baseFundObjects();
    objects.push(
      sideLetter(
        "sl-other-sec",
        "2024-01-01",
        [
          {
            provision_type: "OTHER",
            description: "x",
            carried_interest_percentage: "0.1",
          },
        ],
        { security_ids: ["sec-zzz"] }
      ),
      sideLetter(
        "sl-other-fund",
        "2024-01-01",
        [
          {
            provision_type: "OTHER",
            description: "x",
            carried_interest_percentage: "0.1",
          },
        ],
        { fund_entity_ids: ["gp"] }
      )
    );
    const overrides = sideLetterOverrides(
      FundPackage.fromObjects(objects),
      "sec-a"
    );
    expect(overrides.side_letter_ids).toEqual([]);
    expect(overrides.carried_interest_percentage).toBeUndefined();
  });
});

describe("interestWaterfallInput", () => {
  it("excludes amounts outside the commitment and treats equalization as returned capital", () => {
    const objects = baseFundObjects();
    const contribution = find(objects, "con-sec-a");
    contribution.amount = usd("1025000");
    contribution.components.push({
      purpose: "LATE_CLOSING_INTEREST",
      amount: usd("25000"),
      outside_commitment: true,
    });
    find(objects, "dis-sec-a").components[0].distribution_type = "EQUALIZATION";

    const pkg = FundPackage.fromObjects(objects);
    const input = interestWaterfallInput(pkg, buildLedger(pkg), "sec-a");
    expect(
      input.contributions.map((c) => [c.date, c.amount.toFixed(2)])
    ).toEqual([
      ["2024-02-15", "1000000.00"],
      ["2024-06-30", "-100000.00"],
    ]);
    expect(input.distributions).toEqual([]);
  });

  it("excludes fees from capital when the return-of-capital tier does", () => {
    const objects = baseFundObjects();
    find(objects, "wf").tiers[0].includes_fees_and_expenses = false;
    const contribution = find(objects, "con-sec-a");
    contribution.amount = usd("1050000");
    contribution.components.push({
      purpose: "MANAGEMENT_FEE",
      amount: usd("50000"),
    });

    const pkg = FundPackage.fromObjects(objects);
    const input = interestWaterfallInput(pkg, buildLedger(pkg), "sec-a");
    expect(input.contributions[0].amount.toFixed(2)).toEqual("1000000.00");
  });

  it("collects GP carry attributable to the interest and the interests it was transferred from", () => {
    const objects = baseFundObjects();
    objects.push(
      {
        object_type: "TX_FUND_INTEREST_DISTRIBUTION",
        id: "dis-gp-carry",
        date: "2024-06-30",
        security_id: "sec-gp",
        fund_distribution_id: "dist-1",
        amount: usd("20000"),
        components: [
          {
            distribution_type: "CARRIED_INTEREST",
            amount: usd("20000"),
            attributable_security_id: "sec-a",
          },
        ],
      },
      {
        object_type: "TX_FUND_INTEREST_ISSUANCE",
        id: "iss-c",
        security_id: "sec-c",
        custom_id: "LP-3",
        date: "2024-09-30",
        stakeholder_id: "sh-b",
        fund_interest_class_id: "lp",
        commitment_amount: usd("10000000"),
        security_law_exemptions: [],
      },
      {
        object_type: "TX_FUND_INTEREST_TRANSFER",
        id: "trf",
        date: "2024-09-30",
        security_id: "sec-a",
        commitment_amount: usd("10000000"),
        resulting_security_ids: ["sec-c"],
      }
    );
    find(objects, "dis-sec-a").components[0].is_recallable = false;
    const pkg = FundPackage.fromObjects(objects);
    const input = interestWaterfallInput(pkg, buildLedger(pkg), "sec-c");

    expect(input.recorded).toHaveLength(1);
    expect(input.recorded[0].investor.RETURN_OF_CAPITAL.toFixed(2)).toEqual(
      "100000.00"
    );
    expect(
      input.recorded[0].general_partner.CARRIED_INTEREST.toFixed(2)
    ).toEqual("20000.00");
    expect(input.distributions[0].amount.toFixed(2)).toEqual("120000.00");
  });
});

describe("runInterestWaterfall", () => {
  it("re-runs the governing waterfall with side letter carry", () => {
    const objects = baseFundObjects();
    objects.push(
      sideLetter("sl", "2024-01-01", [
        {
          provision_type: "CARRIED_INTEREST_DISCOUNT",
          description: "10%",
          carried_interest_percentage: "0.1",
        },
      ])
    );
    const pkg = FundPackage.fromObjects(objects);
    const run = runInterestWaterfall(pkg, buildLedger(pkg), "sec-a");
    expect(run.waterfall.id).toEqual("wf");
    expect(run.overrides.carried_interest_percentage!.toNumeric()).toEqual(
      "0.1"
    );
    expect(
      run.result.distributions[0].investor.RETURN_OF_CAPITAL.toFixed(2)
    ).toEqual("100000.00");
  });

  it("requires a waterfall", () => {
    const pkg = FundPackage.fromObjects(baseFundObjects());
    expect(() => runInterestWaterfall(pkg, buildLedger(pkg), "sec-gp")).toThrow(
      /no distribution waterfall/
    );
  });
});
