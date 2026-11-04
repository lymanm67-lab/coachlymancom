import { describe, it, expect } from "vitest";
import { chunkLine, cleanHook } from "./clipCaptions";

describe("chunkLine", () => {
  it("never puts more than 4 words on screen", () => {
    const cues = chunkLine("one two three four five six seven eight nine", 0, 9);
    expect(cues.map((c) => c.text.split(" ").length)).toEqual([4, 4, 1]);
  });
  it("keeps cue times inside the spoken line", () => {
    const cues = chunkLine("a b c d e", 10, 15);
    expect(cues[0].start).toBe(10);
    expect(cues[cues.length - 1].end).toBe(15);
  });
});

describe("cleanHook", () => {
  it("strips em and en dashes", () => {
    expect(cleanHook("Stop waiting — start now")).toBe("Stop waiting, start now");
  });
});
