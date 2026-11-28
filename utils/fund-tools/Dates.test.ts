import Decimal from "./Decimal.js";
import {
  addMonths,
  compareDates,
  dayCount,
  daysBetween,
  growthFactor,
  parseDate,
  yearFraction,
} from "./Dates.js";

const EIGHT_PERCENT = Decimal.from("0.08");

describe("Dates", () => {
  it("validates ISO calendar dates", () => {
    expect(parseDate("2024-02-29")).toEqual({ year: 2024, month: 2, day: 29 });
    expect(() => parseDate("2023-02-29")).toThrow(RangeError);
    expect(() => parseDate("2023-13-01")).toThrow(RangeError);
    expect(() => parseDate("03/01/2023")).toThrow(TypeError);
  });

  it("counts actual days across leap years", () => {
    expect(daysBetween("2021-01-01", "2026-01-01")).toEqual(1826);
    expect(daysBetween("2026-01-01", "2021-01-01")).toEqual(-1826);
    expect(compareDates("2023-09-15", "2023-03-15")).toBeGreaterThan(0);
  });

  it("adds months clamping to month end", () => {
    expect(addMonths("2024-01-31", 1)).toEqual("2024-02-29");
    expect(addMonths("2023-01-31", 1)).toEqual("2023-02-28");
    expect(addMonths("2020-02-29", 12)).toEqual("2021-02-28");
    expect(addMonths("2021-11-15", 3)).toEqual("2022-02-15");
    expect(addMonths("2021-03-15", -3)).toEqual("2020-12-15");
  });

  it("applies the US 30/360 day count", () => {
    expect(dayCount("2021-01-31", "2021-03-31", "30_360")).toEqual(60);
    expect(dayCount("2021-01-15", "2021-07-15", "30_360")).toEqual(180);
    expect(
      yearFraction("2021-01-01", "2022-01-01", "30_360").toNumeric()
    ).toEqual("1");
    expect(
      yearFraction("2021-01-01", "2021-07-02", "ACTUAL_365").toFixed(6)
    ).toEqual("0.498630");
  });

  describe("growthFactor", () => {
    it("compounds annually on each anniversary", () => {
      const factor = growthFactor("2021-01-01", "2026-01-01", {
        rate: EIGHT_PERCENT,
        compounding: "COMPOUNDING",
        period: "ANNUAL",
      });
      expect(factor.toNumeric()).toEqual("1.4693280768");
    });

    it("accrues simple interest for a stub period after whole periods", () => {
      const factor = growthFactor("2021-01-01", "2022-07-02", {
        rate: EIGHT_PERCENT,
        compounding: "COMPOUNDING",
        period: "ANNUAL",
      });
      const expected = Decimal.from("1.08").times(
        Decimal.ONE.plus(EIGHT_PERCENT.times(182).dividedBy(365))
      );
      expect(factor.eq(expected)).toBe(true);
    });

    it("supports quarterly, daily and simple accrual", () => {
      expect(
        growthFactor("2021-01-01", "2022-01-01", {
          rate: EIGHT_PERCENT,
          compounding: "COMPOUNDING",
          period: "QUARTERLY",
        }).toNumeric()
      ).toEqual("1.08243216");
      expect(
        growthFactor("2021-01-01", "2022-01-01", {
          rate: EIGHT_PERCENT,
          compounding: "COMPOUNDING",
          period: "DAILY",
        }).toFixed(8)
      ).toEqual("1.08327757");
      expect(
        growthFactor("2021-01-01", "2022-07-01", {
          rate: EIGHT_PERCENT,
          compounding: "SIMPLE",
          convention: "30_360",
        }).toNumeric()
      ).toEqual("1.12");
    });

    it("is 1 when no time has elapsed", () => {
      expect(
        growthFactor("2022-01-01", "2021-01-01", {
          rate: EIGHT_PERCENT,
          compounding: "SIMPLE",
        }).eq(Decimal.ONE)
      ).toBe(true);
    });
  });
});
