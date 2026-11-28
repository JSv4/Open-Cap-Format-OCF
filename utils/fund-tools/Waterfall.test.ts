import Decimal from "./Decimal.js";
import { WaterfallTier } from "./Model.js";
import {
  UnsupportedWaterfallError,
  WaterfallResult,
  runWaterfall,
} from "./Waterfall.js";

const d = (value: string) => Decimal.from(value);
const flow = (date: string, amount: string) => ({ date, amount: d(amount) });

/** Classic buyout terms: 8% compounding hurdle, 100% catch-up, 80/20. */
const BUYOUT_TIERS: WaterfallTier[] = [
  {
    type: "RETURN_OF_CAPITAL",
    basis: "ALL_CONTRIBUTED_CAPITAL",
    includes_fees_and_expenses: true,
  },
  {
    type: "PREFERRED_RETURN",
    rate: "0.08",
    compounding_type: "COMPOUNDING",
    compounding_period: "ANNUAL",
    day_count_convention: "ACTUAL_365",
  },
  {
    type: "CATCH_UP",
    general_partner_percentage: "1",
    target_carried_interest_percentage: "0.2",
  },
  { type: "CARRIED_INTEREST_SPLIT", carried_interest_percentage: "0.2" },
];

/** Venture terms: no hurdle, 20% carry stepping up to 25% after a 3.0x return. */
const VENTURE_TIERS: WaterfallTier[] = [
  { type: "RETURN_OF_CAPITAL", basis: "ALL_CONTRIBUTED_CAPITAL" },
  {
    type: "CARRIED_INTEREST_SPLIT",
    carried_interest_percentage: "0.2",
    ceiling: { metric: "MULTIPLE_OF_CONTRIBUTED_CAPITAL", value: "3" },
  },
  { type: "CARRIED_INTEREST_SPLIT", carried_interest_percentage: "0.25" },
];

function tierAmounts(result: WaterfallResult, index = 0) {
  return result.distributions[index].tiers.map((t) => ({
    type: t.type,
    investor: t.to_investor.toFixed(2),
    gp: t.to_general_partner.toFixed(2),
  }));
}

describe("runWaterfall", () => {
  describe("whole-fund waterfall with a compounding hurdle and full catch-up", () => {
    it("matches the hand-computed textbook split", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [flow("2026-01-01", "25000000")],
        }
      );
      // Hurdle: 10,000,000 x 1.08^5 = 14,693,280.768
      expect(tierAmounts(result)).toEqual([
        { type: "RETURN_OF_CAPITAL", investor: "10000000.00", gp: "0.00" },
        { type: "PREFERRED_RETURN", investor: "4693280.77", gp: "0.00" },
        { type: "CATCH_UP", investor: "0.00", gp: "1173320.19" },
        {
          type: "CARRIED_INTEREST_SPLIT",
          investor: "7306719.23",
          gp: "1826679.81",
        },
      ]);
      const [distribution] = result.distributions;
      expect(distribution.general_partner.total.toFixed(2)).toEqual(
        "3000000.00"
      );
      expect(distribution.investor.total.toFixed(2)).toEqual("22000000.00");
      expect(distribution.investor.RESIDUAL_PROFIT.toFixed(2)).toEqual(
        "7306719.23"
      );
    });

    it("pays nothing to the GP until the hurdle is cleared", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [flow("2026-01-01", "12000000")],
        }
      );
      expect(result.distributions[0].general_partner.total.toFixed(2)).toEqual(
        "0.00"
      );
      expect(
        result.distributions[0].investor.PREFERRED_RETURN.toFixed(2)
      ).toEqual("2000000.00");
    });

    it("gives the GP 100% of proceeds inside the catch-up", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [flow("2026-01-01", "15000000")],
        }
      );
      expect(
        result.distributions[0].general_partner.CATCH_UP.toFixed(2)
      ).toEqual("306719.23");
      expect(
        result.distributions[0].general_partner.CARRIED_INTEREST.toFixed(2)
      ).toEqual("0.00");
    });

    it("carries hurdle and catch-up state across distributions", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [
            flow("2026-01-01", "12000000"),
            flow("2027-01-01", "13000000"),
          ],
        }
      );
      // Remaining hurdle at 2027-01-01: 10M x 1.08^6 - 12M x 1.08 = 2,908,743.2290
      expect(tierAmounts(result, 1)).toEqual([
        { type: "RETURN_OF_CAPITAL", investor: "0.00", gp: "0.00" },
        { type: "PREFERRED_RETURN", investor: "2908743.23", gp: "0.00" },
        { type: "CATCH_UP", investor: "0.00", gp: "1227185.81" },
        {
          type: "CARRIED_INTEREST_SPLIT",
          investor: "7091256.77",
          gp: "1772814.19",
        },
      ]);
      // Once the catch-up is complete the GP holds exactly 20% of total profit.
      expect(result.totals.general_partner.toFixed(2)).toEqual("3000000.00");
    });

    it("measures the hurdle from the date of each contribution", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [
            flow("2021-01-01", "6000000"),
            flow("2023-01-01", "4000000"),
          ],
          distributions: [flow("2026-01-01", "40000000")],
        }
      );
      const expectedPref = d("6000000")
        .times(d("1.08").pow(5))
        .plus(d("4000000").times(d("1.08").pow(3)))
        .minus("10000000");
      expect(
        result.distributions[0].investor.PREFERRED_RETURN.toFixed(2)
      ).toEqual(expectedPref.toFixed(2));
      expect(result.totals.general_partner.toFixed(2)).toEqual("6000000.00");
    });

    it("supports partial (80/20) catch-ups", () => {
      const tiers: WaterfallTier[] = BUYOUT_TIERS.map((t) =>
        t.type === "CATCH_UP" ? { ...t, general_partner_percentage: "0.8" } : t
      );
      const result = runWaterfall(
        { tiers },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [flow("2026-01-01", "25000000")],
        }
      );
      // y = (0.2 x 4,693,280.77) / (0.8 - 0.2) = 1,564,426.9233
      const catchUp = result.distributions[0].tiers[2];
      expect(catchUp.to_general_partner.toFixed(2)).toEqual("1251541.54");
      expect(catchUp.to_investor.toFixed(2)).toEqual("312885.38");
      expect(result.totals.general_partner.toFixed(2)).toEqual("3000000.00");
    });

    it("applies a side letter carried interest override to catch-up and split tiers", () => {
      const result = runWaterfall(
        { tiers: BUYOUT_TIERS },
        {
          contributions: [flow("2021-01-01", "10000000")],
          distributions: [flow("2026-01-01", "25000000")],
        },
        { carriedInterestPercentage: d("0.15") }
      );
      expect(result.totals.general_partner.toFixed(2)).toEqual("2250000.00");
    });
  });

  describe("venture waterfall with tiered carry", () => {
    it("steps the carried interest up once the investor reaches the multiple", () => {
      const result = runWaterfall(
        { tiers: VENTURE_TIERS },
        {
          contributions: [flow("2023-04-01", "10000000")],
          distributions: [flow("2030-06-30", "50000000")],
        }
      );
      expect(tierAmounts(result)).toEqual([
        { type: "RETURN_OF_CAPITAL", investor: "10000000.00", gp: "0.00" },
        {
          type: "CARRIED_INTEREST_SPLIT",
          investor: "20000000.00",
          gp: "5000000.00",
        },
        {
          type: "CARRIED_INTEREST_SPLIT",
          investor: "11250000.00",
          gp: "3750000.00",
        },
      ]);
    });

    it("treats capital returned outside the waterfall as reducing contributed capital", () => {
      const result = runWaterfall(
        { tiers: VENTURE_TIERS },
        {
          contributions: [
            flow("2023-04-01", "10000000"),
            flow("2023-09-15", "-1000000"),
          ],
          distributions: [flow("2027-01-01", "25000000")],
        }
      );
      expect(
        result.distributions[0].investor.RETURN_OF_CAPITAL.toFixed(2)
      ).toEqual("9000000.00");
      expect(result.totals.general_partner.toFixed(2)).toEqual("3200000.00");
    });
  });

  it("always splits each distribution exactly between investor and GP", () => {
    const result = runWaterfall(
      { tiers: BUYOUT_TIERS },
      {
        contributions: [
          flow("2021-03-01", "3333333.33"),
          flow("2022-03-01", "1234567.89"),
        ],
        distributions: [
          flow("2025-11-17", "7777777.77"),
          flow("2026-02-03", "1000000.01"),
        ],
      }
    );
    for (const distribution of result.distributions) {
      expect(
        distribution.investor.total
          .plus(distribution.general_partner.total)
          .toFixed(2)
      ).toEqual(distribution.gross.toFixed(2));
    }
  });

  it("gives any proceeds left after the last tier to the investor", () => {
    const result = runWaterfall(
      {
        tiers: [
          { type: "RETURN_OF_CAPITAL", basis: "ALL_CONTRIBUTED_CAPITAL" },
        ],
      },
      {
        contributions: [flow("2021-01-01", "100")],
        distributions: [flow("2022-01-01", "150")],
      }
    );
    expect(result.distributions[0].tiers[1]).toMatchObject({
      type: "REMAINDER",
      tier_index: -1,
    });
    expect(result.distributions[0].investor.total.toFixed(2)).toEqual("150.00");
  });

  describe("unsupported terms", () => {
    const input = {
      contributions: [flow("2021-01-01", "100")],
      distributions: [flow("2022-01-01", "500")],
    };

    it("rejects IRR-based ceilings", () => {
      const tiers: WaterfallTier[] = [
        {
          type: "CARRIED_INTEREST_SPLIT",
          carried_interest_percentage: "0.2",
          ceiling: { metric: "INTERNAL_RATE_OF_RETURN", value: "0.25" },
        },
      ];
      expect(() => runWaterfall({ tiers }, input)).toThrow(
        UnsupportedWaterfallError
      );
    });

    it("rejects custom tiers", () => {
      const tiers: WaterfallTier[] = [
        { type: "CUSTOM", custom_tier_description: "Per Section 8.3(d)" },
      ];
      expect(() => runWaterfall({ tiers }, input)).toThrow(/Section 8.3\(d\)/);
    });

    it("rejects catch-ups that can never complete", () => {
      const tiers: WaterfallTier[] = [
        {
          type: "CATCH_UP",
          general_partner_percentage: "0.2",
          target_carried_interest_percentage: "0.2",
        },
      ];
      expect(() => runWaterfall({ tiers }, input)).toThrow(
        UnsupportedWaterfallError
      );
    });
  });
});
