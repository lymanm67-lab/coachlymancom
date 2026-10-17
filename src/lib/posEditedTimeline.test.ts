import { describe, expect, it } from "vitest";
import { buildEditedTimeline, toEdited, toOriginal } from "./posEditedTimeline";
import type { PosSegment } from "./podcastos";

const seg = (id: string, start: number, end: number, removed = false): PosSegment => ({
  id, speaker_id: null, seq: 0, start_time: start, end_time: end, text: "x",
  edited_text: null, removed, highlighted: false,
});

describe("edited timeline", () => {
  const segs = [seg("a", 157, 200), seg("b", 200, 230, true), seg("c", 230, 260)];
  const { pieces, duration } = buildEditedTimeline(segs);
  it("cut stretches take no space", () => expect(duration).toBe(73));
  it("maps edited time after a cut back to the recording", () => expect(toOriginal(pieces, 50)).toBe(237));
  it("a time inside a cut snaps to the next kept part", () => expect(toEdited(pieces, 215)).toBe(43));
});
