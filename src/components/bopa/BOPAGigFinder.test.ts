import { describe, it, expect, beforeEach } from "vitest";
import { readGigPreferences, writeGigPreferences, rememberGigSearch } from "./BOPAGigFinder";

describe("saved speaking search preferences", () => {
  beforeEach(() => localStorage.clear());

  it("restores the topic and area for the next search", () => {
    const preferences = rememberGigSearch({ topic: "NPHC leadership", location: "Ohio", topics: [], areas: [] });
    expect(writeGigPreferences("host", preferences)).toBe(true);
    expect(readGigPreferences("host")).toEqual({ topic: "NPHC leadership", location: "Ohio", topics: ["NPHC leadership"], areas: ["Ohio"] });
  });

  it("keeps multiple saved topics and areas without duplicates", () => {
    const first = rememberGigSearch({ topic: "NPHC leadership", location: "Ohio", topics: [], areas: [] });
    const second = rememberGigSearch({ ...first, topic: "Business coaching", location: "New York" });
    const third = rememberGigSearch({ ...second, topic: " NPHC leadership ", location: "Ohio" });
    expect(third.topics).toEqual(["Business coaching", "NPHC leadership"]);
    expect(third.areas).toEqual(["New York", "Ohio"]);
  });

  it("does not share preferences between signed-in accounts", () => {
    writeGigPreferences("host", { topic: "Leadership", location: "Ohio", topics: ["Leadership"], areas: ["Ohio"] });
    expect(readGigPreferences("other")).toEqual({ topic: "", location: "", topics: [], areas: [] });
  });

  it("recovers from malformed saved data", () => {
    localStorage.setItem("bopa-gig-preferences:host", "invalid json");
    expect(readGigPreferences("host").topics).toEqual([]);
  });
});