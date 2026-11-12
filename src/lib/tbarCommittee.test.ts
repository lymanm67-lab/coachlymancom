import { describe, expect, it } from "vitest";
import { mergeApprovedSignups, type CommitteeMember } from "./tbarCommittee";

const roster: CommitteeMember[] = [
  { name: "Tracy Carter", role: "Chair, Legislative Affairs", status: "officer" },
  { name: "Dr. Jannie Wimbush-White", role: "Member", status: "member", committee: "Student Engagement" },
  { name: "Sedric Granger", role: "Member", status: "pending" },
];

describe("approved T-BAR sign-ups", () => {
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

  it("never changes an officer's role", () => {
    const out = mergeApprovedSignups(roster, [{ name: "Tracy Carter", committee: "Logistics" }]);
    expect(out[0]).toEqual(roster[0]);
  });
});
