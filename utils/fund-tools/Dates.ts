import Decimal from "./Decimal.js";

/**
 * Calendar helpers for OCF `Date` values (ISO-8601 `YYYY-MM-DD`). Dates are
 * treated as calendar days with no time zone, so results are identical on
 * every platform regardless of the host's local time zone.
 */

export type DayCountConvention = "ACTUAL_365" | "30_360";
export type CompoundingPeriod =
  | "DAILY"
  | "MONTHLY"
  | "QUARTERLY"
  | "SEMI_ANNUAL"
  | "ANNUAL";

interface CalendarDate {
  year: number;
  month: number; // 1-12
  day: number; // 1-31
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;

export function parseDate(value: string): CalendarDate {
  const match = ISO_DATE.exec(value);
  if (!match) throw new TypeError(`Invalid OCF date: "${value}"`);
  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  if (
    date.month < 1 ||
    date.month > 12 ||
    date.day < 1 ||
    date.day > daysInMonth(date.year, date.month)
  ) {
    throw new RangeError(`Invalid OCF date: "${value}"`);
  }
  return date;
}

export function formatDate({ year, month, day }: CalendarDate): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(
    2,
    "0"
  )}-${String(day).padStart(2, "0")}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toEpochDay(value: string): number {
  const { year, month, day } = parseDate(value);
  return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

/** Number of calendar days from `start` to `end` (negative if `end` is earlier). */
export function daysBetween(start: string, end: string): number {
  return toEpochDay(end) - toEpochDay(start);
}

/** ISO date comparison usable with Array.prototype.sort. */
export function compareDates(a: string, b: string): number {
  return toEpochDay(a) - toEpochDay(b);
}

/**
 * Adds calendar months, clamping to the last day of the resulting month
 * (e.g. 2024-01-31 + 1 month = 2024-02-29).
 */
export function addMonths(value: string, months: number): string {
  const { year, month, day } = parseDate(value);
  const index = year * 12 + (month - 1) + months;
  const newYear = Math.floor(index / 12);
  const newMonth = (index % 12) + 1;
  return formatDate({
    year: newYear,
    month: newMonth,
    day: Math.min(day, daysInMonth(newYear, newMonth)),
  });
}

/** Day count between two dates under the given convention (US 30/360 "bond basis" for 30_360). */
export function dayCount(
  start: string,
  end: string,
  convention: DayCountConvention
): number {
  if (convention === "ACTUAL_365") return daysBetween(start, end);
  const s = parseDate(start);
  const e = parseDate(end);
  const d1 = s.day === 31 ? 30 : s.day;
  const d2 = e.day === 31 && d1 >= 30 ? 30 : e.day;
  return 360 * (e.year - s.year) + 30 * (e.month - s.month) + (d2 - d1);
}

function daysPerYear(convention: DayCountConvention): number {
  return convention === "ACTUAL_365" ? 365 : 360;
}

/** Fraction of a year between two dates under the given convention. */
export function yearFraction(
  start: string,
  end: string,
  convention: DayCountConvention
): Decimal {
  return Decimal.from(dayCount(start, end, convention)).dividedBy(
    daysPerYear(convention)
  );
}

const MONTHS_PER_PERIOD: Record<Exclude<CompoundingPeriod, "DAILY">, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  SEMI_ANNUAL: 6,
  ANNUAL: 12,
};

export interface GrowthOptions {
  rate: Decimal;
  compounding: "SIMPLE" | "COMPOUNDING";
  period?: CompoundingPeriod;
  convention?: DayCountConvention;
}

/**
 * Growth factor of one unit of capital from `start` to `end` at an annual
 * `rate`.
 *
 * - SIMPLE: `1 + rate * yearFraction`.
 * - COMPOUNDING: whole compounding periods are counted from `start` (so an
 *   annually compounding return compounds on each anniversary of the
 *   contribution), and any stub period accrues simple interest:
 *   `(1 + rate / n)^periods * (1 + rate * stubYearFraction)`.
 *   DAILY compounding uses `(1 + rate / daysPerYear)^days`.
 *
 * Returns 1 when `end` is on or before `start`.
 */
export function growthFactor(
  start: string,
  end: string,
  options: GrowthOptions
): Decimal {
  const convention = options.convention ?? "ACTUAL_365";
  if (compareDates(end, start) <= 0) return Decimal.ONE;
  if (options.compounding === "SIMPLE") {
    return Decimal.ONE.plus(
      options.rate.times(yearFraction(start, end, convention))
    );
  }
  const period = options.period ?? "ANNUAL";
  if (period === "DAILY") {
    const days = dayCount(start, end, convention);
    return Decimal.ONE.plus(
      options.rate.dividedBy(daysPerYear(convention))
    ).pow(days);
  }
  const months = MONTHS_PER_PERIOD[period];
  let periods = 0;
  while (compareDates(addMonths(start, (periods + 1) * months), end) <= 0) {
    periods += 1;
  }
  const anchor = addMonths(start, periods * months);
  const periodicRate = options.rate.times(months).dividedBy(12);
  return Decimal.ONE.plus(periodicRate)
    .pow(periods)
    .times(
      Decimal.ONE.plus(
        options.rate.times(yearFraction(anchor, end, convention))
      )
    );
}
