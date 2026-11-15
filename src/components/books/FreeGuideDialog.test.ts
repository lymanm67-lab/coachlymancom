import { describe, it, expect } from "vitest";
import { freeGuideSchema } from "./FreeGuideDialog";

describe("free guide sign-up rules", () => {
  it("requires a name", () => {
    expect(freeGuideSchema.safeParse({ name: " ", email: "a@b.co" }).success).toBe(false);
  });
  it("requires a valid email", () => {
    expect(freeGuideSchema.safeParse({ name: "Ann", email: "not-an-email" }).success).toBe(false);
  });
  it("allows phone to be left blank", () => {
    expect(freeGuideSchema.safeParse({ name: "Ann", email: "a@b.co", phone: "" }).success).toBe(true);
  });
  it("rejects a phone that is not a number", () => {
    expect(freeGuideSchema.safeParse({ name: "Ann", email: "a@b.co", phone: "call me" }).success).toBe(false);
  });
});
