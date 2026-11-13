import { describe, expect, it } from "vitest";
import { csvCell, csvText } from "./csvSafe";

describe("csvCell", () => {
  it("turns formula starts into plain text", () => {
    expect(csvCell("=HYPERLINK(\"http://x\")")).toBe(`"'=HYPERLINK(""http://x"")"`);
    expect(csvCell("+1+1")).toBe(`"'+1+1"`);
    expect(csvCell("-2+3")).toBe(`"'-2+3"`);
    expect(csvCell("@SUM(A1)")).toBe(`"'@SUM(A1)"`);
    expect(csvCell("  =1+1")).toBe(`"'  =1+1"`);
  });
  it("leaves normal text, numbers and empties alone", () => {
    expect(csvCell("Dell Robinson")).toBe(`"Dell Robinson"`);
    expect(csvCell(1985)).toBe(`"1985"`);
    expect(csvCell(null)).toBe(`""`);
    expect(csvCell(["Picnic", "Gala"])).toBe(`"Picnic; Gala"`);
  });
  it("builds a whole file", () => {
    expect(csvText(["Name"], [["=cmd"]])).toBe(`"Name"\n"'=cmd"`);
  });
});
