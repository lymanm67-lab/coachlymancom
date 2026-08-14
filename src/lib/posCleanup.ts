/**
 * Transcript driven audio cleanup helpers for PodcastOS Studio.
 *
 * Two jobs live here:
 *  1. Finding filler words ("um", "uh", crutch phrases) inside kept segments and
 *     turning them into tiny cut ranges.
 *  2. Subtracting those cuts from the keep list so the browser renderer never
 *     plays them back.
 *
 * Word level timing is estimated by spreading each segment's duration across its
 * characters. Whisper style transcripts pace fairly evenly, so this lands close
 * enough for short filler words, and every cut gets a small guard band.
 */

import type { PosSegment } from "@/lib/podcastos";
import type { RenderRange } from "@/lib/posRender";

/** Single word disfluencies. Safe to remove in almost every recording. */
const FILLER_WORDS = [
  "um",
  "umm",
  "ummm",
  "uh",
  "uhh",
  "uhhh",
  "er",
  "err",
  "erm",
  "ah",
  "ahh",
  "eh",
  "hmm",
  "hmmm",
  "mmm",
];

/** Crutch phrases. Only removed when aggressive cleanup is turned on. */
const FILLER_PHRASES = ["you know", "i mean", "sort of", "kind of", "like i said", "basically", "literally"];

export interface CleanupOptions {
  /** Remove single word disfluencies. */
  fillers: boolean;
  /** Also remove crutch phrases. */
  aggressive: boolean;
}

export interface FillerHit {
  phrase: string;
  start: number;
  end: number;
}

const GUARD = 0.02;

function normalize(word: string) {
  return word.toLowerCase().replace(/[^a-z']/g, "");
}

/**
 * Estimates the clock time of every word in a segment using character offsets.
 */
function timeWords(segment: PosSegment) {
  const text = (segment.edited_text ?? segment.text ?? "").trim();
  const start = Number(segment.start_time);
  const end = Number(segment.end_time);
  const span = Math.max(0.001, end - start);
  const chars = Math.max(1, text.length);

  const words: { raw: string; clean: string; start: number; end: number }[] = [];
  const re = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const from = match.index;
    const to = from + match[0].length;
    words.push({
      raw: match[0],
      clean: normalize(match[0]),
      start: start + (from / chars) * span,
      end: start + (to / chars) * span,
    });
  }
  return words;
}

/** Finds filler words and phrases across the kept segments. */
export function findFillers(segments: PosSegment[], options: CleanupOptions): FillerHit[] {
  if (!options.fillers && !options.aggressive) return [];
  const phrases = options.aggressive ? FILLER_PHRASES.map((p) => p.split(" ")) : [];
  const hits: FillerHit[] = [];

  for (const segment of segments) {
    if (segment.removed) continue;
    const words = timeWords(segment);

    for (let i = 0; i < words.length; i += 1) {
      // Multi word crutch phrases first so they win over single word matches.
      const phrase = phrases.find((parts) => parts.every((part, k) => words[i + k]?.clean === part));
      if (phrase) {
        const last = words[i + phrase.length - 1];
        hits.push({ phrase: phrase.join(" "), start: words[i].start, end: last.end });
        i += phrase.length - 1;
        continue;
      }
      if (options.fillers && FILLER_WORDS.includes(words[i].clean)) {
        hits.push({ phrase: words[i].clean, start: words[i].start, end: words[i].end });
      }
    }
  }
  return hits;
}

/** Removes the cut ranges from the keep ranges, dropping slivers that are too short to hear. */
export function subtractRanges(keep: RenderRange[], cuts: RenderRange[]): RenderRange[] {
  if (!cuts.length) return keep;
  const padded = cuts
    .map((c) => ({ start: c.start - GUARD, end: c.end + GUARD }))
    .sort((a, b) => a.start - b.start);

  const out: RenderRange[] = [];
  for (const range of keep) {
    let pieces: RenderRange[] = [{ ...range }];
    for (const cut of padded) {
      const next: RenderRange[] = [];
      for (const piece of pieces) {
        if (cut.end <= piece.start || cut.start >= piece.end) {
          next.push(piece);
          continue;
        }
        if (cut.start > piece.start) next.push({ start: piece.start, end: cut.start });
        if (cut.end < piece.end) next.push({ start: cut.end, end: piece.end });
      }
      pieces = next;
    }
    out.push(...pieces.filter((p) => p.end - p.start > 0.06));
  }
  return out;
}

export function fillerSeconds(hits: FillerHit[]) {
  return hits.reduce((sum, h) => sum + (h.end - h.start), 0);
}

export interface PauseHit {
  start: number;
  end: number;
  length: number;
}

/**
 * Finds long silences between kept segments and returns the part that should be
 * cut, leaving a short natural breath so the edit does not sound rushed.
 */
export function findLongPauses(
  segments: PosSegment[],
  maxPause = 1.5,
  keepPause = 0.35,
): PauseHit[] {
  const kept = segments
    .filter((s) => !s.removed)
    .slice()
    .sort((a, b) => Number(a.start_time) - Number(b.start_time));

  const hits: PauseHit[] = [];
  for (let i = 1; i < kept.length; i += 1) {
    const prevEnd = Number(kept[i - 1].end_time);
    const start = Number(kept[i].start_time);
    const gap = start - prevEnd;
    if (gap > maxPause) {
      hits.push({ start: prevEnd + keepPause, end: start - keepPause, length: gap });
    }
  }
  return hits.filter((h) => h.end - h.start > 0.1);
}

export function pauseSeconds(hits: PauseHit[]) {
  return hits.reduce((sum, h) => sum + (h.end - h.start), 0);
}
