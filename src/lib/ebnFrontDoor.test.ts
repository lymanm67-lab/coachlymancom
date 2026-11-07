import { describe, expect, it } from "vitest";
import { shouldShowFrontDoor } from "./ebnFrontDoor";

const base = { visited: false, joined: false, signedIn: false, hash: "", search: "", userAgent: "Mozilla/5.0 Chrome" };

describe("EBN front door", () => {
  it("shows the splash to a first-time visitor", () => {
    expect(shouldShowFrontDoor(base)).toBe(true);
  });
  it("skips the splash for returning visitors", () => {
    expect(shouldShowFrontDoor({ ...base, visited: true })).toBe(false);
  });
  it("skips the splash for members who joined or signed in", () => {
    expect(shouldShowFrontDoor({ ...base, joined: true })).toBe(false);
    expect(shouldShowFrontDoor({ ...base, signedIn: true })).toBe(false);
  });
  it("skips the splash for jump links and search engines", () => {
    expect(shouldShowFrontDoor({ ...base, hash: "#join-chapter" })).toBe(false);
    expect(shouldShowFrontDoor({ ...base, userAgent: "Googlebot/2.1" })).toBe(false);
  });
});
