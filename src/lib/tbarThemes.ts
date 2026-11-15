/**
 * Sorts T-BAR survey "what would you change" comments into a handful of themes.
 * Plain word rules (no AI), so it is free, instant and updates as answers come in.
 * Each comment lands in exactly one theme: the one with the most matching words,
 * ties go to the theme listed first. Empty answers like "Nothing" are skipped.
 */
export type ThemeKey = "students" | "travel" | "inclusion" | "learning" | "planning" | "activities" | "other";

export const COMMENT_THEMES: { key: ThemeKey; label: string; hint: string; words: RegExp[] }[] = [
  { key: "students", label: "Connecting with students", hint: "Mentoring and time with current students",
    words: [/\bstudents?\b/, /\bmentor/, /\blegacy\b/, /\bcarry the torch\b/] },
  { key: "travel", label: "Lodging, parking and travel", hint: "Hotels, prices, parking and shuttles",
    words: [/\blodging\b/, /\bhotels?\b/, /\bhousing\b/, /\baccommodations?\b/, /\bparking\b/, /\bshuttles?\b/, /\btransport/, /\bprice hikes?\b/] },
  { key: "inclusion", label: "Inclusion and togetherness", hint: "Beyond Greek life, all alumni together",
    words: [/\bgreeks?\b/, /\btogether/, /\bseparat/, /\binclusive\b/, /\bintegration\b/, /\bintergration\b/, /\borganizations\b/, /\bdepartment/, /\brepresentation\b/, /\bvacuum\b/] },
  { key: "learning", label: "History, learning and advocacy", hint: "Tours, forums, education and support",
    words: [/\bhistor/, /\beducation\b/, /\bdevelopment\b/, /\badvocacy\b/, /\bforums?\b/, /\bissues\b/, /\bsb1\b/, /\bcultural\b/] },
  { key: "planning", label: "Planning, timing and communication", hint: "Schedule, season, organization and follow-up",
    words: [/\borganized\b/, /\bstructured\b/, /\bcommunications?\b/, /\bsurvey\b/, /\bcold/, /\bweather\b/, /\bfall\b/, /\bsemester\b/, /\bmonths?\b/, /\btimes?\b/, /\boverlap\b/, /\bcheck in\b/, /\bphotograph/] },
  { key: "activities", label: "Entertainment and activities", hint: "Concerts, parties, family fun and food",
    words: [/\bactivit/, /\bentertain/, /\bconcert\b/, /\bcomedy\b/, /\btalent show\b/, /\bparty\b/, /\bdj\b/, /\bevening\b/, /\bfamily\b/, /\bfood\b/, /\bcatered\b/, /\btours?\b/, /\breception\b/, /\bwine\b/, /\bevents?\b/] },
  { key: "other", label: "Other ideas", hint: "Ideas that fit no single theme", words: [] },
];

const NOTHING = /^(nothing|none|no|n\/?a|no changes?|nope)[.!]*$/i;

/** The theme for one comment, or null when the answer says there is nothing to change. */
export function themeOf(comment: string): ThemeKey | null {
  const text = comment.toLowerCase().replace(/[’']/g, "'").trim();
  if (!text || NOTHING.test(text)) return null;
  let best: ThemeKey = "other";
  let bestHits = 0;
  for (const t of COMMENT_THEMES) {
    const hits = t.words.filter((w) => w.test(text)).length;
    if (hits > bestHits) { best = t.key; bestHits = hits; }
  }
  return best;
}

export type ThemeGroup<T> = { key: ThemeKey; label: string; hint: string; items: T[]; pct: number };

/** Groups comments by theme, biggest first, leaving out empty themes and "nothing" answers. */
export function groupByTheme<T>(rows: T[], text: (row: T) => string): ThemeGroup<T>[] {
  const buckets = new Map<ThemeKey, T[]>();
  let counted = 0;
  for (const r of rows) {
    const k = themeOf(text(r) ?? "");
    if (!k) continue;
    counted++;
    buckets.set(k, [...(buckets.get(k) ?? []), r]);
  }
  return COMMENT_THEMES
    .map((t) => ({ key: t.key, label: t.label, hint: t.hint, items: buckets.get(t.key) ?? [], pct: counted ? (buckets.get(t.key)?.length ?? 0) / counted : 0 }))
    .filter((g) => g.items.length > 0)
    .sort((a, b) => (a.key === "other" ? 1 : b.key === "other" ? -1 : b.items.length - a.items.length));
}
