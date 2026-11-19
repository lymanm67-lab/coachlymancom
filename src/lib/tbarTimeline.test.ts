import { describe, expect, it } from "vitest";
import { latestTimelineIndex, timelineMatches, timelinePhase } from "./tbarTimeline";

const step = (date: string, title = "t") => ({ date, title, summary: "", body: "" });

describe("T-BAR timeline phases", () => {
  it("puts 2025 and earlier in History", () => {
    expect(timelinePhase("September 2022")).toBe("history");
    expect(timelinePhase("December 2025 to May 2026")).toBe("history");
  });
  it("puts 2026 in Active milestones", () => {
    expect(timelinePhase("November 18, 2026")).toBe("active");
  });
  it("puts 2027, 2028 and undated items in the Roadmap", () => {
    expect(timelinePhase("January to March 2027")).toBe("roadmap");
    expect(timelinePhase("July to August 2028")).toBe("roadmap");
    expect(timelinePhase("Potential partner")).toBe("roadmap");
  });
});

describe("Jump to latest", () => {
  const steps = [step("November 12, 2026"), step("November 18, 2026"), step("December 1, 2026"), step("January to March 2027")];
  it("picks the newest entry dated on or before today, skipping future dates", () => {
    expect(latestTimelineIndex(steps, new Date(2026, 10, 19))).toBe(1);
  });
  it("counts an entry dated today", () => {
    expect(latestTimelineIndex(steps, new Date(2026, 11, 1, 20))).toBe(2);
  });
});

describe("timeline search", () => {
  it("matches any word in the date, title, summary or body", () => {
    expect(timelineMatches({ ...step("April 27, 2025", "President Gonzalez answers"), body: "" }, "gonzalez")).toBe(true);
    expect(timelineMatches(step("April 27, 2025", "President"), "Level 2")).toBe(false);
  });
});
