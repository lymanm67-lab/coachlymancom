import type { PosSegment } from "@/lib/podcastos";

/**
 * Picks cold open candidates straight from the transcript, with no AI credits spent.
 * Scores spoken windows on hook language, then spreads the winners across the episode
 * so a long show gets one hook up front and two more to re-engage listeners later.
 */

export interface ColdOpenSuggestion {
  start: number;
  end: number;
  text: string;
  score: number;
}

const HOOK_PHRASES = [
  "the truth is",
  "most people",
  "nobody tells you",
  "here is the thing",
  "here's the thing",
  "the biggest mistake",
  "i learned",
  "what changed",
  "the secret",
  "the problem is",
  "let me tell you",
  "i almost quit",
  "i failed",
  "the moment",
  "that is when",
  "that's when",
  "the reason",
  "you have to",
  "you need to",
  "stop ",
  "never ",
  "always ",
  "why ",
  "how ",
  "burn",
  "money",
  "leader",
  "clarity",
  "profit",
];

export interface SuggestOptions {
  count?: number;
  minLen?: number;
  maxLen?: number;
  /** Skip windows already used, so "regenerate" returns fresh picks. */
  exclude?: { start: number; end: number }[];
  keywords?: string[];
}

const MIN_LEN = 14;
const MAX_LEN = 45;

function scoreText(text: string, seconds: number) {
  const lower = text.toLowerCase();
  let score = 0;
  HOOK_PHRASES.forEach((p) => {
    if (lower.includes(p)) score += 3;
  });
  const words = lower.split(/\s+/).filter(Boolean).length;
  const rate = seconds > 0 ? words / seconds : 0;
  // Reward a natural speaking pace, complete sentences, and questions.
  if (rate > 1.8 && rate < 4.2) score += 2;
  if (/[.!?]$/.test(text.trim())) score += 1;
  if (lower.includes("?")) score += 1;
  if (words < 25) score -= 2;
  // Prefer clips near the 25 to 35 second sweet spot.
  score += Math.max(0, 4 - Math.abs(seconds - 30) / 5);
  return score;
}

export function suggestColdOpenCuts(segments: PosSegment[], options: SuggestOptions = {}): ColdOpenSuggestion[] {
  const count = Math.max(1, Math.min(3, options.count ?? 3));
  const minLen = options.minLen ?? MIN_LEN;
  const maxLen = options.maxLen ?? MAX_LEN;
  const exclude = options.exclude ?? [];
  const extraKeywords = (options.keywords ?? []).map((k) => k.trim().toLowerCase()).filter(Boolean);
  const usable = segments
    .filter((s) => !s.removed && Number.isFinite(Number(s.start_time)) && Number.isFinite(Number(s.end_time)))
    .map((s) => ({ start: Number(s.start_time), end: Number(s.end_time), text: (s.text ?? "").trim() }))
    .filter((s) => s.end > s.start)
    .sort((a, b) => a.start - b.start);

  if (!usable.length) return [];

  const duration = usable[usable.length - 1].end;
  const candidates: ColdOpenSuggestion[] = [];

  // Build sliding windows of consecutive segments that land in the target length.
  for (let i = 0; i < usable.length; i += 1) {
    let end = usable[i].end;
    let text = usable[i].text;
    for (let j = i; j < usable.length; j += 1) {
      if (j > i) {
        end = usable[j].end;
        text = `${text} ${usable[j].text}`.trim();
      }
      const seconds = end - usable[i].start;
      if (seconds < minLen) continue;
      if (seconds > maxLen) break;
      if (exclude.some((e) => usable[i].start < e.end && end > e.start)) break;
      let score = scoreText(text, seconds);
      const lower = text.toLowerCase();
      extraKeywords.forEach((k) => {
        if (lower.includes(k)) score += 6;
      });
      candidates.push({ start: usable[i].start, end, text, score });
      break;
    }
  }

  if (!candidates.length) return [];

  // Spread picks across equal parts of the episode so cuts are not clustered.
  const picks: ColdOpenSuggestion[] = [];
  const bucketSize = duration / count;
  for (let b = 0; b < count; b += 1) {
    const from = b * bucketSize;
    const to = (b + 1) * bucketSize;
    const inBucket = candidates
      .filter((c) => c.start >= from && c.start < to)
      .sort((a, b2) => b2.score - a.score);
    if (inBucket[0]) picks.push(inBucket[0]);
  }

  // Backfill from the global best if a bucket had nothing usable.
  if (picks.length < count) {
    candidates
      .slice()
      .sort((a, b2) => b2.score - a.score)
      .forEach((c) => {
        if (picks.length >= count) return;
        const clashes = picks.some((p) => c.start < p.end + 5 && c.end + 5 > p.start);
        if (!clashes) picks.push(c);
      });
  }

  return picks.sort((a, b) => a.start - b.start).slice(0, count);
}
