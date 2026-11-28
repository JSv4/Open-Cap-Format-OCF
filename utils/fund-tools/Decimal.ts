/**
 * Immutable fixed-point decimal backed by BigInt.
 *
 * OCF represents every amount as a `Numeric` string (up to 10 decimal places).
 * Fund arithmetic (pro rata allocations, compounding preferred returns,
 * waterfall splits) must not pick up binary floating point error, so all
 * fund-tools calculations go through this class. Values are held at
 * `SCALE` decimal places; multiplication and division round half away from
 * zero at that scale.
 */
const SCALE = 20;
const FACTOR = 10n ** BigInt(SCALE);
const NUMERIC_PATTERN = /^([+-])?(\d+)(?:\.(\d+))?$/;

export type DecimalInput = Decimal | string | bigint | number;

function roundHalfAwayFromZero(numerator: bigint, denominator: bigint): bigint {
  if (denominator === 0n) throw new RangeError("Division by zero");
  const negative = numerator < 0n !== denominator < 0n;
  const n = numerator < 0n ? -numerator : numerator;
  const d = denominator < 0n ? -denominator : denominator;
  const quotient = n / d;
  const remainder = n % d;
  const rounded = remainder * 2n >= d ? quotient + 1n : quotient;
  return negative ? -rounded : rounded;
}

export default class Decimal {
  static readonly ZERO = new Decimal(0n);
  static readonly ONE = new Decimal(FACTOR);

  /** Raw value scaled by 10^SCALE. */
  private readonly raw: bigint;

  private constructor(raw: bigint) {
    this.raw = raw;
  }

  static from(input: DecimalInput): Decimal {
    if (input instanceof Decimal) return input;
    if (typeof input === "bigint") return new Decimal(input * FACTOR);
    if (typeof input === "number") {
      if (!Number.isSafeInteger(input)) {
        throw new TypeError(
          `Decimal.from only accepts safe integers as numbers (got ${input}); pass a string instead`
        );
      }
      return new Decimal(BigInt(input) * FACTOR);
    }
    const match = NUMERIC_PATTERN.exec(input.trim());
    if (!match) throw new TypeError(`Invalid decimal string: "${input}"`);
    const [, sign, whole, fraction = ""] = match;
    if (fraction.length > SCALE) {
      throw new RangeError(
        `Decimal supports at most ${SCALE} fractional digits (got "${input}")`
      );
    }
    const raw =
      BigInt(whole) * FACTOR + BigInt(fraction.padEnd(SCALE, "0") || "0");
    return new Decimal(sign === "-" ? -raw : raw);
  }

  static sum(values: Iterable<DecimalInput>): Decimal {
    let total = Decimal.ZERO;
    for (const value of values) total = total.plus(value);
    return total;
  }

  static min(a: DecimalInput, b: DecimalInput): Decimal {
    const x = Decimal.from(a);
    const y = Decimal.from(b);
    return x.lte(y) ? x : y;
  }

  static max(a: DecimalInput, b: DecimalInput): Decimal {
    const x = Decimal.from(a);
    const y = Decimal.from(b);
    return x.gte(y) ? x : y;
  }

  plus(other: DecimalInput): Decimal {
    return new Decimal(this.raw + Decimal.from(other).raw);
  }

  minus(other: DecimalInput): Decimal {
    return new Decimal(this.raw - Decimal.from(other).raw);
  }

  times(other: DecimalInput): Decimal {
    return new Decimal(
      roundHalfAwayFromZero(this.raw * Decimal.from(other).raw, FACTOR)
    );
  }

  dividedBy(other: DecimalInput): Decimal {
    const divisor = Decimal.from(other).raw;
    if (divisor === 0n) throw new RangeError("Division by zero");
    return new Decimal(roundHalfAwayFromZero(this.raw * FACTOR, divisor));
  }

  /** Raises this value to a non-negative integer power (exponentiation by squaring). */
  pow(exponent: number): Decimal {
    if (!Number.isInteger(exponent) || exponent < 0) {
      throw new RangeError(`pow requires a non-negative integer exponent`);
    }
    let result: Decimal = Decimal.ONE;
    let base: Decimal = this;
    let e = exponent;
    while (e > 0) {
      if (e % 2 === 1) result = result.times(base);
      base = base.times(base);
      e = Math.floor(e / 2);
    }
    return result;
  }

  negated(): Decimal {
    return new Decimal(-this.raw);
  }

  abs(): Decimal {
    return this.raw < 0n ? this.negated() : this;
  }

  cmp(other: DecimalInput): -1 | 0 | 1 {
    const o = Decimal.from(other).raw;
    if (this.raw < o) return -1;
    if (this.raw > o) return 1;
    return 0;
  }

  eq(other: DecimalInput): boolean {
    return this.cmp(other) === 0;
  }

  lt(other: DecimalInput): boolean {
    return this.cmp(other) < 0;
  }

  lte(other: DecimalInput): boolean {
    return this.cmp(other) <= 0;
  }

  gt(other: DecimalInput): boolean {
    return this.cmp(other) > 0;
  }

  gte(other: DecimalInput): boolean {
    return this.cmp(other) >= 0;
  }

  isZero(): boolean {
    return this.raw === 0n;
  }

  isNegative(): boolean {
    return this.raw < 0n;
  }

  isPositive(): boolean {
    return this.raw > 0n;
  }

  /** Rounds half away from zero to `places` decimal places. */
  round(places: number): Decimal {
    if (!Number.isInteger(places) || places < 0 || places > SCALE) {
      throw new RangeError(`round requires 0..${SCALE} places`);
    }
    const unit = 10n ** BigInt(SCALE - places);
    return new Decimal(roundHalfAwayFromZero(this.raw, unit) * unit);
  }

  /** Fixed-point string with exactly `places` decimal places (rounded half away from zero). */
  toFixed(places: number): string {
    const rounded = this.round(places).raw;
    const negative = rounded < 0n;
    const abs = negative ? -rounded : rounded;
    const whole = abs / FACTOR;
    const fraction = (abs % FACTOR)
      .toString()
      .padStart(SCALE, "0")
      .slice(0, places);
    const body = places > 0 ? `${whole}.${fraction}` : `${whole}`;
    return negative && !/^[0.]+$/.test(body) ? `-${body}` : body;
  }

  /**
   * Shortest exact string, rounded to 10 decimal places so the result always
   * satisfies the OCF `Numeric` pattern.
   */
  toNumeric(): string {
    const fixed = this.toFixed(10);
    return fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;
  }

  toString(): string {
    return this.toNumeric();
  }

  toJSON(): string {
    return this.toNumeric();
  }
}
