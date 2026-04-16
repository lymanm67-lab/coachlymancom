import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import PageSkeleton from "@/components/PageSkeleton";

describe("smoke tests", () => {
  it("environment works", () => {
    expect(1 + 1).toBe(2);
  });

  it("PageSkeleton renders without crashing", () => {
    const { container } = render(<PageSkeleton />);
    expect(container.firstChild).toBeTruthy();
  });
});
