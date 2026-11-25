import { describe, expect, it } from "vitest";
import { LEADERS, STEPS, dedupeRecipients, dueStep, questionsOpen, withLeaders } from "./meetingRsvpRules";

const ny = (iso: string) => new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

describe("December 1 meeting reminders", () => {
  it("sends Nov 23, Nov 30 and Dec 1 at 9 AM Eastern", () => {
    expect(STEPS.map((s) => ny(s.at))).toEqual(["Mon, Nov 23, 9:00 AM", "Mon, Dec 28, 9:00 AM", "Mon, Jan 4, 9:00 AM"]);
  });
  it("only sends inside a send window", () => {
    expect(dueStep(new Date("2026-11-23T14:05:00Z"))).toBe("nov23");
    expect(dueStep(new Date("2026-11-23T17:00:00Z"))).toBeNull();
    expect(dueStep(new Date("2026-11-22T14:05:00Z"))).toBeNull();
  });
  it("takes questions until 6 PM Eastern Dec 1, one hour before the meeting", () => {
    expect(questionsOpen(new Date("2027-01-04T22:59:00Z"))).toBe(true);
    expect(questionsOpen(new Date("2027-01-04T23:00:00Z"))).toBe(false);
  });
  it("sends each person one copy", () => {
    expect(dedupeRecipients([{ email: " A@x.com ", name: "" }, { email: "a@x.com", name: "Ann" }, { email: "bad" }])).toEqual([{ email: "a@x.com", name: "Ann" }]);
  });
  it("invites Dr. Patricia Akerman with the board and affiliate presidents", () => {
    expect(LEADERS.find((l) => l.email === "chalkinc@aol.com")?.greet).toBe("Dr. Akerman");
    expect(LEADERS.some((l) => l.email === "lymanm67@gmail.com")).toBe(false);
  });
  it("gives leaders already on the committee one copy, in committee wording", () => {
    const out = withLeaders([{ email: "jcosper2@gmail.com", name: "Josh" }], true);
    expect(out.filter((r) => r.email === "jcosper2@gmail.com")).toEqual([{ email: "jcosper2@gmail.com", name: "Josh", leader: false }]);
    expect(out.find((r) => r.email === "chalkinc@aol.com")?.leader).toBe(true);
  });
  it("leaves leaders out until approved", () => {
    expect(withLeaders([{ email: "a@x.com", name: "Ann" }], false)).toEqual([{ email: "a@x.com", name: "Ann", leader: false }]);
  });
  it("keeps Danita Cornute out of the December 1 meeting emails", () => {
    expect(LEADERS.some((l) => l.email === "dcornute24@gmail.com")).toBe(false);
    const out = withLeaders([{ email: "dcornute24@gmail.com", name: "Danita Cornute" }, { email: "a@x.com", name: "Ann" }], true);
    expect(out.some((r) => r.email === "dcornute24@gmail.com")).toBe(false);
    expect(out.some((r) => r.email === "a@x.com")).toBe(true);
  });
});
