import { describe, expect, it } from "vitest";
import { isEbnOpenPath, safeEbnNext } from "./ebnMembersOnly";

describe("Alumni Bulletin members-only lock", () => {
  it("keeps the Dec 1 RSVP reply links open", () => {
    expect(isEbnOpenPath("/ebn/rsvp/abc123")).toBe(true);
    expect(isEbnOpenPath("/ebn/rsvp/")).toBe(false);
  });
  it("keeps the T-BAR survey open", () => expect(isEbnOpenPath("/ebn/tbar/survey")).toBe(true));
  it("keeps committee sign-up open", () => expect(isEbnOpenPath("/ebn/tbar-committee")).toBe(true));
  it("keeps headshot upload open", () => expect(isEbnOpenPath("/ebn/headshot?key=x")).toBe(true));
  it("keeps sign-in and password pages open", () => {
    expect(isEbnOpenPath("/ebn/login")).toBe(true);
    expect(isEbnOpenPath("/ebn/set-password")).toBe(true);
  });
  it("locks the home page, T-BAR page and the rest of the Hub", () => {
    for (const p of ["/", "/ebn", "/ebn/tbar", "/ebn/agendas", "/ebn/events/1", "/ebn/photos", "/ebn/history", "/ebn/my-hub", "/ebn/start", "/ebn/video"]) {
      expect(isEbnOpenPath(p)).toBe(false);
    }
  });
  it("only sends people back to Hub pages after sign-in", () => {
    expect(safeEbnNext("/ebn/tbar")).toBe("/ebn/tbar");
    expect(safeEbnNext("//evil.com")).toBeNull();
    expect(safeEbnNext("https://evil.com")).toBeNull();
    expect(safeEbnNext("/admin")).toBeNull();
  });
});
