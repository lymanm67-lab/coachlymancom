import type { PosSegment } from "./podcastos";

export interface KeptPiece {
  seg: PosSegment;
  /** Where this piece starts on the edited (after cuts) timeline. */
  at: number;
  start: number;
  end: number;
}

/** Lays the kept segments end to end so cut stretches take up no space. */
export function buildEditedTimeline(segments: PosSegment[]) {
  const pieces: KeptPiece[] = [];
  let at = 0;
  for (const seg of [...segments].sort((a, b) => a.start_time - b.start_time)) {
    if (seg.removed) continue;
    const start = Number(seg.start_time);
    const end = Number(seg.end_time);
    if (!(end > start)) continue;
    pieces.push({ seg, at, start, end });
    at += end - start;
  }
  return { pieces, duration: at };
}

/** Edited-timeline time to original recording time. */
export function toOriginal(pieces: KeptPiece[], t: number): number {
  if (!pieces.length) return 0;
  for (const p of pieces) {
    if (t <= p.at + (p.end - p.start)) return p.start + Math.max(0, t - p.at);
  }
  return pieces[pieces.length - 1].end;
}

/** Original recording time to edited time. Times inside a cut snap to the next kept piece. */
export function toEdited(pieces: KeptPiece[], t: number): number {
  for (const p of pieces) {
    if (t < p.start) return p.at;
    if (t <= p.end) return p.at + (t - p.start);
  }
  const last = pieces[pieces.length - 1];
  return last ? last.at + (last.end - last.start) : 0;
}

/**
 * Where playback should be at recording time t so cut parts are skipped.
 * Returns t inside kept parts, the next kept start inside a cut, or null past the end.
 */
export function skipCuts(pieces: KeptPiece[], t: number): number | null {
  for (const p of pieces) {
    if (t < p.start - 0.05) return p.start;
    if (t < p.end - 0.05) return t;
  }
  return null;
}
