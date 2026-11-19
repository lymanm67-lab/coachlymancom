import { describe, it, expect } from "vitest";
import { easternToIso, normalizeFlyerEvent, parseFlyerRequest } from "./flyerRules";
import { EBN_HOSTS } from "./ebnCalendar";
import { FLYER_HOST_IDS } from "./flyerRules";

describe("flyer import rules", () => {
  it("reads flyer times as Eastern (7 PM in December is midnight UTC)", () => {
    expect(easternToIso("2026-12-09", "19:00")).toBe("2026-12-10T00:00:00.000Z");
    expect(easternToIso("2027-06-09", "19:00")).toBe("2027-06-09T23:00:00.000Z");
  });
  it("flags a missing date instead of inventing one", () => {
    const e = normalizeFlyerEvent({ title: "Cleveland Mixer", date: "", start_time: "18:00", host: "cleveland" });
    expect(e.starts_at).toBe("");
    expect(e.missing).toContain("date");
  });
  it("drops an end time that is before the start", () => {
    expect(normalizeFlyerEvent({ title: "X", date: "2026-12-09", start_time: "19:00", end_time: "18:00" }).ends_at).toBe("");
  });
  it("falls back to Other affiliates for an unknown host", () => {
    expect(normalizeFlyerEvent({ title: "X", host: "dayton" }).host).toBe("other_affiliate");
  });
  it("keeps only http links", () => {
    expect(normalizeFlyerEvent({ title: "X", online_url: "javascript:alert(1)" }).online_url).toBe("");
  });
  it("needs a flyer image or pasted text", () => {
    expect(parseFlyerRequest({ text: "  " }).ok).toBe(false);
    expect(parseFlyerRequest({ text: "Join us Dec 9" }).ok).toBe(true);
  });
  it("uses the same host list as the calendar", () => {
    expect([...FLYER_HOST_IDS].sort()).toEqual(EBN_HOSTS.map((h) => h.id).sort());
  });
});
