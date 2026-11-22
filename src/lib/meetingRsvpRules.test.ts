import { describe, expect, it } from "vitest";
import { STEPS, dedupeRecipients, dueStep, questionsOpen } from "./meetingRsvpRules";

const ny = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

describe("December 1 meeting reminders", () => {
  it("sends Nov 23, Nov 30 and Dec 1 at 9 AM Eastern", () => {
    expect(STEPS.map((s) => ny(s.at))).toEqual(["Mon, Nov 23, 9:00 AM", "Mon, Nov 30, 9:00 AM", "Tue, Dec 1, 9:00 AM"]);
  });
  it("only sends inside a send window", () => {
    expect(dueStep(new Date("2026-11-23T14:05:00Z"))).toBe("nov23");
    expect(dueStep(new Date("2026-11-23T17:00:00Z"))).toBeNull();
    expect(dueStep(new Date("2026-11-22T14:05:00Z"))).toBeNull();
  });
  it("takes questions until 6 PM Eastern Dec 1, one hour before the meeting", () => {
    expect(questionsOpen(new Date("2026-12-01T22:59:00Z"))).toBe(true);
    expect(questionsOpen(new Date("2026-12-01T23:00:00Z"))).toBe(false);
  });
  it("sends each person one copy", () => {
    expect(dedupeRecipients([{ email: " A@x.com ", name: "" }, { email: "a@x.com", name: "Ann" }, { email: "bad" }])).toEqual([{ email: "a@x.com", name: "Ann" }]);
  });
});
