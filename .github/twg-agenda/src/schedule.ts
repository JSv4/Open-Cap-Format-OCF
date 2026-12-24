const DAY_MS = 24 * 60 * 60 * 1000;

/** Thursday, January 7, 2027. Every later meeting is a multiple of 14 days after this one. */
const FIRST_MEETING = Date.UTC(2027, 0, 7);
const DAYS_BETWEEN_MEETINGS = 14;

/** The agenda goes out on the Monday before a Thursday meeting. */
const AGENDA_LEAD_DAYS = 3;

function startOfDay(date: Date): number {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** The first meeting on or after the given day. */
export function nextMeeting(now: Date): Date {
  const daysSinceFirst = (startOfDay(now) - FIRST_MEETING) / DAY_MS;
  const cycles = Math.max(0, Math.ceil(daysSinceFirst / DAYS_BETWEEN_MEETINGS));
  return addDays(new Date(FIRST_MEETING), cycles * DAYS_BETWEEN_MEETINGS);
}

export function meetingAfter(meeting: Date): Date {
  return addDays(meeting, DAYS_BETWEEN_MEETINGS);
}

/**
 * Cron can only say "every Monday", so this is what makes the schedule biweekly. It stays true from
 * the Monday through the Thursday of a meeting week, so a delayed or re-run job still posts.
 */
export function isAgendaDue(now: Date): boolean {
  const daysUntilMeeting =
    (nextMeeting(now).getTime() - startOfDay(now)) / DAY_MS;
  return daysUntilMeeting <= AGENDA_LEAD_DAYS;
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}
