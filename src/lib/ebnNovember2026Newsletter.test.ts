import { describe, it, expect } from "vitest";
import { buildNovemberHtml, novemberCampaignRows, NL_COPY, FALLBACK_STATS, SEND_AT_ISO, NEWSLETTER_LINKS } from "./ebnNovember2026Newsletter";

const rows = novemberCampaignRows(FALLBACK_STATS);
const all = rows.map((r) => r.html_body + r.subject).join("\n");

describe("November 2026 EBN newsletter", () => {
  it("sends Tuesday, December 1, 2026 at 9 AM New York time once approved", () => {
    const ny = new Date(SEND_AT_ISO).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    expect(ny).toBe("Tuesday, December 1, 2026 at 9:00 AM");
    expect(novemberCampaignRows(FALLBACK_STATS, true).every((r) => r.status === "scheduled" && r.scheduled_at === SEND_AT_ISO)).toBe(true);
  });

  it("stays unscheduled until approved", () => {
    expect(rows.every((r) => r.status === "draft" && r.scheduled_at === null)).toBe(true);
  });

  it("goes to EBN members only, with out-of-state members kept out of the local send", () => {
    const local = rows.filter((r) => r.segment_filter.segment === "local");
    const out = rows.filter((r) => r.segment_filter.segment === "outofstate");
    expect(local.every((r) => JSON.stringify(r.segment_filter.tags) === '["ebn-akron-canton"]')).toBe(true);
    expect(local.every((r) => JSON.stringify(r.segment_filter.exclude_tags) === '["ebn-out-of-state"]')).toBe(true);
    expect(out.every((r) => JSON.stringify(r.segment_filter.tags) === '["ebn-out-of-state"]')).toBe(true);
  });

  it("A/B tests two versions per group, split 50/50", () => {
    expect(rows).toHaveLength(4);
    for (const seg of ["local", "outofstate"]) {
      const pair = rows.filter((r) => r.segment_filter.segment === seg);
      expect(pair.map((r) => r.segment_filter.ab_group).sort()).toEqual(["A", "B"]);
      expect(new Set(pair.map((r) => r.segment_filter.ab_test_id)).size).toBe(1);
      expect(pair.every((r) => r.segment_filter.ab_split === 50)).toBe(true);
      expect(pair[0].subject).not.toBe(pair[1].subject);
    }
  });

  it("only the subject and opening line differ between versions", () => {
    const strip = (seg: "local" | "outofstate", v: "A" | "B") => buildNovemberHtml(seg, v).split(NL_COPY[seg][v].opening).join("");
    expect(strip("local", "A")).toBe(strip("local", "B"));
    expect(strip("outofstate", "A")).toBe(strip("outofstate", "B"));
  });

  it("leaves out the confidential Nov 18 meeting and the internal OUAA check-in", () => {
    for (const banned of ["Bill Kent", "Classic for Columbus", "John Pace", "Wagner", "touch base", "check-in"]) {
      expect(all).not.toContain(banned);
    }
  });

  it("includes GroupMe, Joinit dues and the OU Bobcat Network group in every version", () => {
    for (const r of rows) {
      expect(r.html_body).toContain(NEWSLETTER_LINKS.groupMe);
      expect(r.html_body).toContain("https://app.joinit.com/o/ebony-bobcat-network-1/");
      expect(r.html_body).toContain("https://bobcatnetwork.ohio.edu/groups/189/feed");
    }
  });

  it("uses no long dashes in member copy", () => {
    expect(all).not.toMatch(/[\u2013\u2014]/);
  });
});

describe("Spotlight", () => {
  it("features Tracy Carter with links to the Spotlight page and to nominate someone", () => {
    for (const r of novemberCampaignRows(FALLBACK_STATS)) {
      expect(r.html_body).toContain("Tracy Carter");
      expect(r.html_body).toContain(NEWSLETTER_LINKS.spotlight);
      expect(r.html_body).toContain(NEWSLETTER_LINKS.nominate);
    }
  });
});
