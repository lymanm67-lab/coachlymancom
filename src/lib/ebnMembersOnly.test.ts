import { describe, expect, it } from "vitest";
import { canUsePrivateBulletin, isEbnOpenPath, safeEbnNext } from "./ebnMembersOnly";

describe("Private Alumni Bulletin", () => {
  it("closes all public data collection pages", () => {
    for (const path of ["/ebn/tbar/survey", "/ebn/tbar-committee", "/ebn/rsvp/abc123", "/ebn/headshot?key=x", "/ebn/join", "/ebn/login", "/ebn/set-password"]) {
      expect(isEbnOpenPath(path)).toBe(false);
    }
  });
  it("allows only Lyman with server-verified webmaster access", () => {
    expect(canUsePrivateBulletin("lymanm67@gmail.com", "webmaster")).toBe(true);
    expect(canUsePrivateBulletin("other@example.com", "webmaster")).toBe(false);
    expect(canUsePrivateBulletin("lymanm67@gmail.com", "viewer")).toBe(false);
    expect(canUsePrivateBulletin(undefined, null)).toBe(false);
  });
  it("only returns to Bulletin pages after sign-in", () => {
    expect(safeEbnNext("/ebn/tbar")).toBe("/ebn/tbar");
    expect(safeEbnNext("//evil.com")).toBeNull();
    expect(safeEbnNext("https://evil.com")).toBeNull();
    expect(safeEbnNext("/admin")).toBeNull();
  });
});