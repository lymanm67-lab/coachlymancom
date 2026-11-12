import { describe, expect, it } from "vitest";
import { downloadEbnSummaryPdf, hasSummary, summaryBlocks, summaryFileName } from "./ebnSummaryPdf";

const notes = `MEETING SUMMARY
The November meeting focused on T-BAR 2028 planning.

KEY TAKEAWAYS
• T-BAR planning moved under the EBN Events Committee.
• The next T-BAR meeting is December 1 at 7 PM.`;

const agenda = {
  title: "Akron/Canton EBN Monthly Meeting",
  meeting_date: "2026-11-11",
  notes,
  recording_title: "November 11, 2026: Akron-Canton EBN Meeting (32 min)",
  recording_url: "https://us06web.zoom.us/rec/share/abc",
};

describe("meeting summary downloads", () => {
  it("names the file after the meeting date", () => {
    expect(summaryFileName(agenda)).toBe("ebn-meeting-summary-2026-11-11.pdf");
  });

  it("only offers a download when notes exist", () => {
    expect(hasSummary(agenda)).toBe(true);
    expect(hasSummary({ title: "x", meeting_date: "2026-11-11", notes: "   " })).toBe(false);
    expect(hasSummary(null)).toBe(false);
  });

  it("sends nothing when there is no summary to send", () => {
    expect(downloadEbnSummaryPdf({ title: "x", meeting_date: "2026-11-11", notes: "" })).toBe(false);
  });

  it("makes ALL CAPS lines headings and dash lines bullets", () => {
    const blocks = summaryBlocks(notes);
    expect(blocks[0]).toEqual({ type: "heading", text: "MEETING SUMMARY" });
    expect(blocks[1]).toEqual({ type: "text", text: "The November meeting focused on T-BAR 2028 planning." });
    expect(blocks[2]).toEqual({ type: "heading", text: "KEY TAKEAWAYS" });
    expect(blocks[3]).toEqual({ type: "bullet", text: "T-BAR planning moved under the EBN Events Committee." });
    expect(blocks.filter((b) => b.type === "bullet")).toHaveLength(2);
  });

  it("does not turn a normal sentence into a heading", () => {
    expect(summaryBlocks("Only 103 dues payers are active right now.")[0].type).toBe("text");
  });

  it("writes a real PDF file", async () => {
    let blob: Blob | null = null;
    let name = "";
    const origCreate = URL.createObjectURL;
    const origClick = HTMLAnchorElement.prototype.click;
    URL.createObjectURL = ((b: Blob) => { blob = b; return "blob:test"; }) as typeof URL.createObjectURL;
    HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) { name = this.download; };
    try {
      expect(downloadEbnSummaryPdf(agenda)).toBe(true);
    } finally {
      URL.createObjectURL = origCreate;
      HTMLAnchorElement.prototype.click = origClick;
    }
    expect(name).toBe("ebn-meeting-summary-2026-11-11.pdf");
    const bytes = new Uint8Array(await blob!.arrayBuffer());
    expect(String.fromCharCode(...bytes.slice(0, 5))).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(2000);
    const text = new TextDecoder("latin1").decode(bytes);
    expect(text).toContain("MEETING SUMMARY");
    expect(text).toContain("December 1 at 7 PM");
  });
});
