import { describe, it, expect } from "vitest";
import { LEVEL2_SECTIONS, LEVEL2_DEFAULTS, LEVEL2_SCHEMA, mergeAnswers, answerText, fillBlanks, normalizeImport } from "./tbarLevel2";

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
  it("document answers fill only empty questions", () => {
    const { answers, filled } = fillBlanks({ attendees: "600 to 1,000", venue_name: "" }, { attendees: "300", venue_name: "Baker Center" });
    expect(answers.attendees).toBe("600 to 1,000");
    expect(answers.venue_name).toBe("Baker Center");
    expect(filled).toEqual(["venue_name"]);
  });
  it("an unchecked box or empty list counts as empty", () => {
    expect(fillBlanks({ confirm_accurate: false, priorities: [] }, { confirm_accurate: true, priorities: ["Early Engagement"] }).filled).toEqual(["confirm_accurate", "priorities"]);
  });
  it("AI answers outside a question's choices are dropped", () => {
    const n = normalizeImport({ event_style: "Hybrid", staff_present: "yes", priorities: "Early Engagement; Free food", start_date: "Sept 2028", start_time: "9:30" });
    expect(n.event_style).toBeUndefined();
    expect(n.staff_present).toBe("Yes");
    expect(n.priorities).toEqual(["Early Engagement"]);
    expect(n.start_date).toBeUndefined();
    expect(n.start_time).toBe("09:30");
  });
  it("the AI must answer every question", () => {
    expect(LEVEL2_SCHEMA.required).toHaveLength(all.length);
  });
});

import { mergeSaved } from "./tbarLevel2";
describe("saving the shared Level 2 copy", () => {
  it("keeps a co-chair's newer answer on questions I did not touch", () => {
    const r = mergeSaved({ q1: "", q2: "" }, { q1: "April", q2: "" }, { q1: "", q2: "Danita" });
    expect(r.answers).toEqual({ q1: "April", q2: "Danita" });
    expect(r.conflicts).toEqual([]);
  });
  it("flags a question both people changed differently and keeps mine", () => {
    const r = mergeSaved({ q1: "" }, { q1: "April" }, { q1: "Danita" });
    expect(r.answers.q1).toBe("April");
    expect(r.conflicts).toEqual(["q1"]);
  });
});
