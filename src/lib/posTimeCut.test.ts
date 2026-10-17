import { describe, expect, it } from "vitest";
import { parseTime, planCut } from "./posTimeCut";
import type { PosSegment } from "./podcastos";

const seg = (id: string, start: number, end: number): PosSegment => ({
  id, speaker_id: null, seq: 0, start_time: start, end_time: end, text: "x",
  edited_text: null, removed: false, highlighted: false,
});

describe("time cuts", () => {
  it("parses 2:35 as 155 seconds", () => expect(parseTime("2:35")).toBe(155));
  it("starting the episode at 2:35 removes everything before it", () => {
    const p = planCut([seg("a", 0, 100), seg("b", 150, 170), seg("c", 170, 200)], 0, 155);
    expect(p.updates).toEqual([
      { id: "a", patch: { removed: true } },
      { id: "b", patch: { start_time: 155 } },
    ]);
  });
  it("a cut inside one line keeps both sides", () => {
    const p = planCut([seg("a", 10, 50)], 20, 30);
    expect(p.updates).toEqual([{ id: "a", patch: { end_time: 20 } }]);
    expect(p.inserts[0].start_time).toBe(30);
  });
});
