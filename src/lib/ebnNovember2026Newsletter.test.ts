import { describe, it, expect } from "vitest";
import { buildNovemberHtml, novemberCampaignRows, NL_COPY, FALLBACK_STATS, SEND_AT_ISO, NEWSLETTER_LINKS, NL_DECEMBER_MEETING } from "./ebnNovember2026Newsletter";

const rows = novemberCampaignRows(FALLBACK_STATS);
const all = rows.map((r) => r.html_body + r.subject).join("\n");

describe("December in-person chapter meeting", () => {
  it("starts Saturday December 12, 2026 at noon Eastern", () => {
    const start = new Date(NL_DECEMBER_MEETING.startsAt).toLocaleString("en-US", { timeZone: "America/New_York", weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    expect(start).toBe("Saturday, December 12, 2026 at 12:00 PM");
  });
  it("ends at 1:30 PM Eastern", () => {
    expect(new Date(NL_DECEMBER_MEETING.endsAt).toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" })).toBe("1:30 PM");
    expect(Date.parse(NL_DECEMBER_MEETING.endsAt) - Date.parse(NL_DECEMBER_MEETING.startsAt)).toBe(90 * 60 * 1000);
  });
  it("requires reservations by December 9, 2026", () => {
    expect(NL_DECEMBER_MEETING.reserveBy).toBe("2026-12-09");
  });
});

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
    expect(local.every((r) => JSON.stringify(r.segment_filter.exclude_tags) === '["ebn-out-of-state","ebn-no-newsletter"]')).toBe(true);
    expect(out.every((r) => JSON.stringify(r.segment_filter.tags) === '["ebn-out-of-state"]')).toBe(true);
  });

  it("leaves opted-out contacts (Danita Cornute) out of both groups", () => {
    expect(rows.every((r) => (r.segment_filter.exclude_tags as string[]).includes("ebn-no-newsletter"))).toBe(true);
  });

  it("sends one version per group, no A/B test", () => {
    expect(rows).toHaveLength(2);
    for (const seg of ["local", "outofstate"]) {
      const single = rows.filter((r) => r.segment_filter.segment === seg);
      expect(single).toHaveLength(1);
      expect(single[0].subject).toBe(NL_COPY[seg as "local" | "outofstate"].subject);
      expect(single[0].segment_filter.ab_group).toBeUndefined();
    }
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

import { readFileSync } from "node:fs";
describe("member email sender name", () => {
  it("member emails come from Alumni & Friends Updates, never a Bobcat name", () => {
    const gmail = readFileSync("supabase/functions/_shared/gmailSend.ts", "utf8");
    const broadcast = readFileSync("supabase/functions/broadcast-send/index.ts", "utf8");
    expect(gmail).toContain(`EBN_FROM = '"Alumni & Friends Updates" <ebnakroncanton@gmail.com>'`);
    expect(broadcast).toContain(`EBN_FROM = "Alumni & Friends Updates <ebn@coachlyman.com>"`);
    expect(gmail + broadcast).not.toMatch(/Bobcat/i);
  });
});

describe("no Bobcat wording in member emails", () => {
  // Web addresses (akroncantonbobcats.com, bobcatnetwork.ohio.edu, Joinit) can't change; only words readers see.
  const visible = (html: string) =>
    html.replace(/<[^>]+>/g, " ").replace(/https?:\/\/\S+/g, " ");
  it("newsletter subjects and text never say Bobcat", () => {
    for (const r of rows) {
      expect(r.subject).not.toMatch(/bobcat/i);
      expect(visible(r.html_body)).not.toMatch(/bobcat/i);
    }
  });
  it("meeting reminders, invites and committee emails never say Bobcat", () => {
    const files = [
      "supabase/functions/ebn-meeting-rsvp/index.ts",
      "supabase/functions/ebn-hub/index.ts",
      "supabase/functions/ebn-hub/tbarApproval.ts",
      "supabase/functions/ebn-survey-invite/index.ts",
      "supabase/functions/ebn-headshots/emails.ts",
      "supabase/functions/ebn-volunteer-signup/index.ts",
      "supabase/functions/ebn-public-submit/index.ts",
    ];
    for (const f of files) {
      const words = readFileSync(f, "utf8")
        .split("\n").filter((l) => !l.trim().startsWith("//")).join("\n")
        .replace(/akroncantonbobcats\\?\.com/gi, "");
      expect(words, f).not.toMatch(/bobcat/i);
    }
  });
});
