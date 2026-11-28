import Decimal from "./Decimal.js";

describe("Decimal", () => {
  describe(".from", () => {
    it("parses OCF Numeric strings exactly", () => {
      expect(Decimal.from("1234.5678901234").toNumeric()).toEqual(
        "1234.5678901234"
      );
      expect(Decimal.from("-0.25").toNumeric()).toEqual("-0.25");
      expect(Decimal.from("+7").toNumeric()).toEqual("7");
      expect(Decimal.from("0010.500").toNumeric()).toEqual("10.5");
    });

    it("accepts bigints and safe integers but rejects floats", () => {
      expect(Decimal.from(42n).toNumeric()).toEqual("42");
      expect(Decimal.from(-3).toNumeric()).toEqual("-3");
      expect(() => Decimal.from(0.1)).toThrow(TypeError);
    });

    it("rejects malformed strings", () => {
      for (const bad of ["", "1e5", "1,000", "abc", "1.2.3", ".5"]) {
        expect(() => Decimal.from(bad)).toThrow(TypeError);
      }
    });
  });

  describe("arithmetic", () => {
    it("avoids binary floating point error", () => {
      expect(Decimal.from("0.1").plus("0.2").toNumeric()).toEqual("0.3");
      expect(Decimal.from("1000000.01").minus("0.01").toNumeric()).toEqual(
        "1000000"
      );
    });

    it("multiplies and divides at high precision", () => {
      expect(
        Decimal.from("0.0225").times("40000000").dividedBy(4).toFixed(2)
      ).toEqual("225000.00");
      expect(Decimal.ONE.dividedBy(3).times(3).toFixed(10)).toEqual(
        "1.0000000000"
      );
      expect(() => Decimal.ONE.dividedBy(0)).toThrow(RangeError);
    });

    it("raises to integer powers", () => {
      expect(Decimal.from("1.08").pow(5).toNumeric()).toEqual("1.4693280768");
      expect(Decimal.from("2").pow(0).toNumeric()).toEqual("1");
      expect(() => Decimal.from("2").pow(-1)).toThrow(RangeError);
    });

    it("sums, compares and picks min/max", () => {
      expect(Decimal.sum(["1.10", "2.20", "-0.30"]).toNumeric()).toEqual("3");
      expect(Decimal.from("2").gt("1.99")).toBe(true);
      expect(Decimal.from("-1").isNegative()).toBe(true);
      expect(Decimal.min("3", "-4").toNumeric()).toEqual("-4");
      expect(Decimal.max("3", "-4").toNumeric()).toEqual("3");
    });
  });

  describe("rounding", () => {
    it("rounds half away from zero", () => {
      expect(Decimal.from("2.345").toFixed(2)).toEqual("2.35");
      expect(Decimal.from("-2.345").toFixed(2)).toEqual("-2.35");
      expect(Decimal.from("2.344").toFixed(2)).toEqual("2.34");
      expect(Decimal.from("0.5").toFixed(0)).toEqual("1");
    });

    it("never renders negative zero", () => {
      expect(Decimal.from("-0.001").toFixed(2)).toEqual("0.00");
      expect(Decimal.from("-0.00000000001").toNumeric()).toEqual("0");
    });

    it("produces strings that satisfy the OCF Numeric pattern", () => {
      const numeric = /^[+-]?[0-9]+(\.[0-9]{1,10})?$/;
      expect(Decimal.ONE.dividedBy(7).toNumeric()).toMatch(numeric);
      expect(JSON.stringify({ amount: Decimal.from("12.50") })).toEqual(
        '{"amount":"12.5"}'
      );
    });
  });
});
