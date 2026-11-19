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
