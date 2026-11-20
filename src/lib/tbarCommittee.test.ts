import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { mergeApprovedSignups, type CommitteeMember } from "./tbarCommittee";

const roster: CommitteeMember[] = [
  { name: "Tracy Carter", role: "Chair, Legislative Affairs", status: "officer" },
  { name: "Dr. Jannie Wimbush-White", role: "Member", status: "member", committee: "Student Engagement" },
  { name: "Sedric Granger", role: "Member", status: "pending" },
];

describe("approved T-BAR sign-ups", () => {
  it("lists Dr. Michael Wells as a member pending confirmation", () => {
    const page = readFileSync("src/pages/ebn/EBNTbar.tsx", "utf8");
    const rosterSource = page.split("const COMMITTEE: CommitteeMember[] = [")[1]?.split("\n];")[0] ?? "";
    const entries = [...rosterSource.matchAll(/\{ name: "([^"]+)", role: "([^"]+)", status: "([^"]+)"/g)]
      .map(([, name, role, status]) => ({ name, role, status }));
    expect(entries.filter((m) => m.name === "Dr. Michael Wells")).toEqual([
      { name: "Dr. Michael Wells", role: "Member", status: "pending" },
    ]);
  });

  it("adds a newly approved person as a member with their committee", () => {
    const out = mergeApprovedSignups(roster, [{ name: "New Person", committee: "Logistics" }]);
    expect(out).toHaveLength(4);
    expect(out[3]).toEqual({ name: "New Person", role: "Member", status: "member", committee: "Logistics" });
  });

  it("does not list someone twice when they are already on the page", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Jannie Wimbush-White", committee: "Student Engagement" }]);
    expect(out).toHaveLength(3);
  });

  it("moves an approved invitee from pending to member", () => {
    const out = mergeApprovedSignups(roster, [{ name: "sedric granger", committee: "Entertainment" }]);
    expect(out.find((m) => m.name === "Sedric Granger")).toMatchObject({ status: "member", committee: "Entertainment" });
  });

  it("treats a middle initial as the same person", () => {
    const out = mergeApprovedSignups(roster, [{ name: "George H Wilson", committee: "Event Setup & Decor" }]);
    const withInitial = [...roster, { name: "George Wilson", role: "Member", status: "member" as const }];
    const merged = mergeApprovedSignups(withInitial, [{ name: "George H Wilson", committee: "Event Setup & Decor" }]);
    expect(merged.filter((m) => m.name.toLowerCase().includes("wilson"))).toHaveLength(1);
    expect(merged.find((m) => m.name === "George Wilson")).toMatchObject({ committee: "Event Setup & Decor" });
    expect(out).toHaveLength(4);
  });

  it("treats a middle initial with a period as the same person", () => {
    const withChair = [...roster, { name: "Vincent Briley", role: "Chair, Historian and Archivist", status: "officer" as const }];
    const merged = mergeApprovedSignups(withChair, [{ name: "Vincent L. Briley", committee: "Historian and Archivist" }]);
    expect(merged.filter((m) => m.name.toLowerCase().includes("briley"))).toHaveLength(1);
  });

  it("gives a sign-up approved as chair a chair card", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Pat Lee", committee: "Entertainment", role: "chair" }]);
    expect(out[3]).toEqual({ name: "Pat Lee", role: "Chair, Entertainment", status: "officer", committee: "Entertainment" });
  });

  it("titles an approved Alumni & Student Volunteers signup as chair", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Pat Lee", committee: "Alumni & Student Volunteers", role: "chair" }]);
    expect(out[3].role).toBe("Chair, Alumni & Student Volunteers");
  });

  it("moves a listed member up to chair when approved as chair", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Sedric Granger", committee: "Sponsorship and Fundraising", role: "chair" }]);
    expect(out).toHaveLength(3);
    expect(out[2]).toMatchObject({ role: "Chair, Sponsorship and Fundraising", status: "officer" });
  });

  it("keeps a member approval as a member", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Pat Lee", committee: "Entertainment", role: "member" }]);
    expect(out[3]).toMatchObject({ role: "Member", status: "member" });
  });

  it("never changes an officer's role", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Tracy Carter", committee: "Logistics" }]);
    expect(out[0]).toEqual(roster[0]);
  });
});

import { resolveSeat, seatChoices, TBAR_COMMITTEES } from "./tbarCommittee";

describe("committee seat choices", () => {
  it("offers Chair or Member when the chair seat is vacant", () => {
    expect(seatChoices("Registration and Attendee Services")).toEqual(["chair", "member"]);
  });
  it("offers only Member when the committee already has a chair", () => {
    expect(seatChoices("Historian and Archivist")).toEqual(["member"]);
    expect(seatChoices("Logistics")).toEqual(["member"]);
    expect(seatChoices("Communications, Marketing and Media")).toEqual(["member"]);
  });
  it("offers only Member with no committee or no preference", () => {
    expect(seatChoices("")).toEqual(["member"]);
    expect(seatChoices("No preference")).toEqual(["member"]);
  });
  it("turns a chair request on a filled seat into member", () => {
    expect(resolveSeat("Event Setup & Decor", "chair")).toBe("member");
    expect(resolveSeat("Entertainment", "chair")).toBe("chair");
    expect(resolveSeat("Entertainment", undefined)).toBe("member");
  });
  it("lists exactly the four vacant chair seats", () => {
    expect(TBAR_COMMITTEES.filter((c) => c.chairOpen).map((c) => c.name).sort()).toEqual([
      "Alumni & Student Volunteers", "Entertainment",
      "Registration and Attendee Services", "Sponsorship and Fundraising",
    ]);
  });
});

import { committeeDescription, committeeOfRole, openChairs } from "./tbarCommittee";

describe("chair seats marked filled by an approver", () => {
  it("drops a filled seat from the open list", () => {
    expect(openChairs(["Entertainment"])).not.toContain("Entertainment");
    expect(openChairs(["Entertainment"])).toHaveLength(3);
  });
  it("stops offering Chair for a filled seat", () => {
    expect(seatChoices("Entertainment", ["Entertainment"])).toEqual(["member"]);
    expect(resolveSeat("Entertainment", "chair", ["Entertainment"])).toBe("member");
    expect(seatChoices("Sponsorship and Fundraising", ["Entertainment"])).toEqual(["chair", "member"]);
  });
  it("offers Chair again after the seat is reopened", () => {
    expect(seatChoices("Entertainment", [])).toEqual(["chair", "member"]);
  });
  it("matches open-position titles to their committee", () => {
    expect(committeeOfRole("Chair, Alumni & Student Volunteers")).toBe("Alumni & Student Volunteers");
    expect(committeeOfRole("Chair, Communications, Marketing and Media")).toBe("Communications, Marketing and Media");
  });
  it("removes the 'chair is open' line once filled", () => {
    expect(committeeDescription("Entertainment", ["Entertainment"])).not.toMatch(/is open/);
    expect(committeeDescription("Alumni & Student Volunteers", ["Alumni & Student Volunteers"])).not.toMatch(/is open/);
    expect(committeeDescription("Entertainment")).toMatch(/This chair is open\.$/);
  });
  it("keeps Events under Danita with Event Setup & Decor as its own team and no open chair", () => {
    const names = TBAR_COMMITTEES.map((c) => c.name);
    expect(names).toContain("Events");
    expect(names).toContain("Event Setup & Decor");
    expect(seatChoices("Event Setup & Decor")).toEqual(["member"]);
    expect(seatChoices("Events")).toEqual(["member"]);
  });
  it("has a filled Vendor Services chair separate from Vendor Contracts", () => {
    const names = TBAR_COMMITTEES.map((c) => c.name);
    expect(names).toContain("Vendor Services");
    expect(names).toContain("Vendor Contracts");
    expect(seatChoices("Vendor Services")).toEqual(["member"]);
  });
});
