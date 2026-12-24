import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isAgendaDue, meetingAfter, nextMeeting } from "../src/schedule.ts";

const day = (date: Date) => date.toISOString().slice(0, 10);
const at = (date: string, time = "14:17") => new Date(`${date}T${time}:00Z`);

describe("nextMeeting", () => {
  const cases = [
    ["2026-12-24", "2027-01-07", "before the first meeting"],
    ["2027-01-04", "2027-01-07", "on the first agenda Monday"],
    ["2027-01-07", "2027-01-07", "on the day of a meeting"],
    ["2027-01-08", "2027-01-21", "on the day after a meeting"],
    ["2027-01-18", "2027-01-21", "on the second agenda Monday"],
    ["2028-01-03", "2028-01-06", "a year later"],
  ] as const;

  for (const [today, expected, name] of cases) {
    it(`is ${expected} ${name}`, () => {
      assert.equal(day(nextMeeting(at(today))), expected);
    });
  }

  it("does not depend on the time of day", () => {
    assert.equal(day(nextMeeting(at("2027-01-07", "23:59"))), "2027-01-07");
    assert.equal(day(nextMeeting(at("2027-01-08", "00:00"))), "2027-01-21");
  });
});

describe("isAgendaDue", () => {
  it("is true on every other Monday from January 4, 2027, and on no Monday before", () => {
    const due: string[] = [];
    for (
      let monday = at("2026-12-07");
      monday < at("2027-03-02");
      monday = new Date(monday.getTime() + 7 * 24 * 60 * 60 * 1000)
    ) {
      if (isAgendaDue(monday)) due.push(day(monday));
    }
    assert.deepEqual(due, [
      "2027-01-04",
      "2027-01-18",
      "2027-02-01",
      "2027-02-15",
      "2027-03-01",
    ]);
  });

  it("always leads to a Thursday three days later", () => {
    let monday = at("2027-01-04");
    for (let cycle = 0; cycle < 60; cycle++) {
      const meeting = nextMeeting(monday);
      assert.equal(monday.getUTCDay(), 1);
      assert.equal(meeting.getUTCDay(), 4);
      assert.equal(isAgendaDue(monday), true);
      monday = meetingAfter(monday);
    }
  });

  it("stays true when a job runs late in the week, until the meeting is over", () => {
    assert.equal(isAgendaDue(at("2027-01-05")), true);
    assert.equal(isAgendaDue(at("2027-01-07")), true);
    assert.equal(isAgendaDue(at("2027-01-08")), false);
  });
});
