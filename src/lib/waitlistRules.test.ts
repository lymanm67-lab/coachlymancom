import { describe, it, expect } from "vitest";
import { parseWaitlist } from "./waitlistRules";

describe("parseWaitlist", () => {
  it("lowercases email so the same person can't join a waitlist twice", () => {
    const a = parseWaitlist({ slug: "i-will-day-1", firstName: "Ann", email: " Ann@Example.COM " });
    const b = parseWaitlist({ slug: "i-will-day-1", firstName: "Ann", email: "ann@example.com" });
    expect("value" in a && "value" in b && a.value.email === b.value.email).toBe(true);
  });
  it("requires a first name", () => {
    expect(parseWaitlist({ slug: "dodd-compliance-webinar", firstName: "  ", email: "a@b.co" }).ok).toBe(false);
  });
  it("rejects a bad email", () => {
    expect(parseWaitlist({ slug: "dodd-compliance-webinar", firstName: "Al", email: "not-an-email" }).ok).toBe(false);
  });
  it("rejects an unsafe webinar name", () => {
    expect(parseWaitlist({ slug: "../x", firstName: "Al", email: "a@b.co" }).ok).toBe(false);
  });
});

import { inviteVariant, inviteCopy } from "./waitlistRules";
describe("waitlist invite A/B", () => {
  it("gives the same person the same version every time, ignoring capital letters", () => {
    expect(inviteVariant("Ann@Example.com")).toBe(inviteVariant("ann@example.com"));
  });
  it("splits people across both versions", () => {
    const v = new Set(["a@x.co", "b@x.co", "c@x.co", "d@x.co", "e@x.co", "f@x.co"].map(inviteVariant));
    expect(v.size).toBe(2);
  });
  it("versions differ in subject but name the same DODD date", () => {
    const a = inviteCopy("dodd-compliance-webinar", "x", "A"), b = inviteCopy("dodd-compliance-webinar", "x", "B");
    expect(a.subject).not.toBe(b.subject);
    expect(a.when).toBe("Thursday, January 7, 2027 at 11:00 AM Eastern");
    expect(b.when).toBe(a.when);
  });
});
