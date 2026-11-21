import { describe, it, expect } from "vitest";
import { LEVEL2_SECTIONS, LEVEL2_DEFAULTS, mergeAnswers, answerText } from "./tbarLevel2";

const all = LEVEL2_SECTIONS.flatMap((s) => s.fields);
describe("OUAA Level 2 application", () => {
  it("has every university section", () => {
    expect(LEVEL2_SECTIONS.map((s) => s.title)).toEqual(["Applicant Information", "Proposed Event Details", "Proposed Event Partnership", "Finance", "Vendor Information", "Event Marketing and Promotion", "Event-in-a-Box", "Summary and Confirmation"]);
  });
  it("lists all five OUAA priorities", () => {
    expect(all.find((f) => f.key === "priorities")!.options).toHaveLength(5);
  });
  it("starts with 600 to 1,000 attendees and in-person", () => {
    expect(LEVEL2_DEFAULTS.attendees).toBe("600 to 1,000");
    expect(LEVEL2_DEFAULTS.event_style).toBe("In-person");
  });
  it("saved answers override starters", () => {
    expect(mergeAnswers({ attendees: "800" }).attendees).toBe("800");
  });
  it("unchecked confirmation reads No", () => {
    expect(answerText(all.find((f) => f.key === "confirm_accurate")!, {})).toBe("No");
  });
});
