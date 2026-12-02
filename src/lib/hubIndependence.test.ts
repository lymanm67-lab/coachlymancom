import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { HUB_DISCLOSURE, HUB_NONAFFILIATION } from "./ebnLinks";

// Public Bobcat Hub pages must read as an independent site: no EBN logo,
// no links to EBN, OUAA, dues or donation pages. Member emails are not covered here.
const dirs = ["src/pages/ebn", "src/components/ebn"];
const files = [
  ...dirs.flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".tsx")).map((f) => join(d, f)).filter((f) => !f.endsWith("/EBNMembersOnly.tsx"))),
  "src/pages/EBNPortal.tsx",
  "src/pages/EBNVideo.tsx",
  "public/ebn/video.html",
];
const src = files.map((f) => ({ f, s: readFileSync(f, "utf8") }));

describe("Bobcat Hub independence", () => {
  it("never links to EBN, Joinit dues, the OU Bobcat Network group or donations", () => {
    const banned = /ebonybobcatnetwork\.org|joinit\.com|givecampus\.com|bobcatnetwork\.ohio\.edu|EBN_LINKS\.(dues|bobcatNetwork|nationalEbn|scholarship|donate)/;
    expect(src.filter(({ s }) => banned.test(s)).map(({ f }) => f)).toEqual([]);
  });

  it("links to OUAA pages only for the committee-only Level 2 form", () => {
    const hits = src.flatMap(({ f, s }) =>
      s.split("\n").filter((l) => /ohio\.edu\/alumni/.test(l) && !l.includes("sponsored-event-support-application")).map(() => f));
    expect(hits).toEqual([]);
  });

  it("never shows the EBN logo", () => {
    expect(src.filter(({ s }) => /ebn-logo|ebn-center-logo/.test(s)).map(({ f }) => f)).toEqual([]);
  });

  it("states it is not affiliated with Ohio University, OUAA or EBN", () => {
    expect(HUB_DISCLOSURE).toBe(
      "Alumni Bulletin is independently operated and has no affiliation with or endorsement from Ohio University, the Ohio University Alumni Association, or any national alumni network.",
    );
  });

  it("home page says it is not affiliated with Ohio University or Ebony Bobcat Network", () => {
    expect(HUB_NONAFFILIATION).toBe(
      "Not affiliated or associated with Ohio University or Ebony Bobcat Network.",
    );
    expect(readFileSync("src/pages/EBNPortal.tsx", "utf8")).toContain("HUB_NONAFFILIATION");
  });

  it("never names EBN or the Ebony Bobcat Network in page text", () => {
    const hits = src.flatMap(({ f, s }) =>
      s.split("\n")
        .filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l))
        .filter((l) => /\bEBN\b|Ebony Bobcat Network/.test(l))
        .map((l) => `${f}: ${l.trim().slice(0, 80)}`));
    expect(hits).toEqual([]);
  });

  it("uses the site name Alumni Bulletin, not the old Akron-Canton name", () => {
    expect(src.filter(({ s }) => s.includes("Akron-Canton Alumni Bulletin")).map(({ f }) => f)).toEqual([]);
  });
});
