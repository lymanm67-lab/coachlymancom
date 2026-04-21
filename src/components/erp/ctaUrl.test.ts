import { describe, it, expect } from "vitest";
import {
  buildCtaUrl,
  getUtmContentForRole,
  ROLE_UTM_CONTENT,
  DEFAULT_UTM_CONTENT,
} from "./ctaUrl";

describe("getUtmContentForRole", () => {
  it("returns CEO value for 'ceo' role", () => {
    expect(getUtmContentForRole("ceo")).toBe(ROLE_UTM_CONTENT.ceo);
  });

  it("returns admin value for 'admin' role", () => {
    expect(getUtmContentForRole("admin")).toBe(ROLE_UTM_CONTENT.admin);
  });

  it("returns moderator value for 'moderator' role", () => {
    expect(getUtmContentForRole("moderator")).toBe(ROLE_UTM_CONTENT.moderator);
  });

  it("is case-insensitive", () => {
    expect(getUtmContentForRole("ADMIN")).toBe(ROLE_UTM_CONTENT.admin);
    expect(getUtmContentForRole("Moderator")).toBe(ROLE_UTM_CONTENT.moderator);
  });

  it("trims whitespace before matching", () => {
    expect(getUtmContentForRole("  admin  ")).toBe(ROLE_UTM_CONTENT.admin);
    expect(getUtmContentForRole("\tceo\n")).toBe(ROLE_UTM_CONTENT.ceo);
  });

  it("returns fallback for null/undefined/empty role", () => {
    expect(getUtmContentForRole(null)).toBe(DEFAULT_UTM_CONTENT);
    expect(getUtmContentForRole(undefined)).toBe(DEFAULT_UTM_CONTENT);
    expect(getUtmContentForRole("")).toBe(DEFAULT_UTM_CONTENT);
    expect(getUtmContentForRole("   ")).toBe(DEFAULT_UTM_CONTENT);
  });

  it("returns fallback for unknown role", () => {
    expect(getUtmContentForRole("guest")).toBe(DEFAULT_UTM_CONTENT);
    expect(getUtmContentForRole("xyz")).toBe(DEFAULT_UTM_CONTENT);
  });

  it("returns fallback for non-string inputs (defensive)", () => {
    // @ts-expect-error testing runtime defensiveness
    expect(getUtmContentForRole(42)).toBe(DEFAULT_UTM_CONTENT);
    // @ts-expect-error testing runtime defensiveness
    expect(getUtmContentForRole({})).toBe(DEFAULT_UTM_CONTENT);
  });

  it("uses a fallback value distinct from any real role mapping", () => {
    // Ensures analytics can distinguish unknown/missing roles from real ones
    const realValues = Object.values(ROLE_UTM_CONTENT);
    expect(realValues).not.toContain(DEFAULT_UTM_CONTENT);
  });
});

describe("buildCtaUrl - basic UTM injection", () => {
  it("adds all 4 UTM params to a clean URL", () => {
    const result = buildCtaUrl("https://example.com/funnel", "ceo");
    const u = new URL(result);
    expect(u.searchParams.get("utm_source")).toBe("admin_dashboard");
    expect(u.searchParams.get("utm_medium")).toBe("internal_cta");
    expect(u.searchParams.get("utm_campaign")).toBe("ceo_primary");
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.ceo);
  });

  it("returns '#' for empty/null/undefined URL", () => {
    expect(buildCtaUrl("", "admin")).toBe("#");
    expect(buildCtaUrl(null, "admin")).toBe("#");
    expect(buildCtaUrl(undefined, "admin")).toBe("#");
    expect(buildCtaUrl("   ", "admin")).toBe("#");
  });

  it("normalizes URLs missing the https:// protocol", () => {
    const result = buildCtaUrl("example.com/funnel", "ceo");
    expect(result.startsWith("https://example.com/funnel")).toBe(true);
  });

  it("preserves existing http:// protocol", () => {
    const result = buildCtaUrl("http://example.com", "ceo");
    expect(result.startsWith("http://example.com")).toBe(true);
  });
});

describe("buildCtaUrl - merging with existing query params", () => {
  it("preserves a single existing non-UTM query param", () => {
    const result = buildCtaUrl("https://example.com/funnel?ref=newsletter", "ceo");
    const u = new URL(result);
    expect(u.searchParams.get("ref")).toBe("newsletter");
    expect(u.searchParams.get("utm_source")).toBe("admin_dashboard");
  });

  it("preserves multiple existing query params", () => {
    const result = buildCtaUrl(
      "https://example.com/funnel?ref=email&campaign_id=42&promo=spring",
      "admin",
    );
    const u = new URL(result);
    expect(u.searchParams.get("ref")).toBe("email");
    expect(u.searchParams.get("campaign_id")).toBe("42");
    expect(u.searchParams.get("promo")).toBe("spring");
    expect(u.searchParams.get("utm_source")).toBe("admin_dashboard");
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.admin);
  });

  it("overrides existing UTM params with new values", () => {
    const result = buildCtaUrl(
      "https://example.com?utm_source=facebook&utm_medium=cpc&utm_content=old_value",
      "moderator",
    );
    const u = new URL(result);
    expect(u.searchParams.get("utm_source")).toBe("admin_dashboard");
    expect(u.searchParams.get("utm_medium")).toBe("internal_cta");
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.moderator);
  });

  it("preserves URL hash fragment", () => {
    const result = buildCtaUrl("https://example.com/funnel#section-2", "ceo");
    expect(result).toContain("#section-2");
  });

  it("preserves URL path with trailing slash and segments", () => {
    const result = buildCtaUrl("https://example.com/a/b/c/?x=1", "ceo");
    const u = new URL(result);
    expect(u.pathname).toBe("/a/b/c/");
    expect(u.searchParams.get("x")).toBe("1");
  });

  it("does not duplicate UTM params when called twice", () => {
    const first = buildCtaUrl("https://example.com/funnel", "ceo");
    const second = buildCtaUrl(first, "ceo");
    const u = new URL(second);
    expect(u.searchParams.getAll("utm_source")).toHaveLength(1);
    expect(u.searchParams.getAll("utm_content")).toHaveLength(1);
  });
});

describe("buildCtaUrl - role-based utm_content", () => {
  const baseUrl = "https://example.com/funnel?ref=email";

  it("applies CEO utm_content for ceo role with existing query params", () => {
    const u = new URL(buildCtaUrl(baseUrl, "ceo"));
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.ceo);
    expect(u.searchParams.get("ref")).toBe("email");
  });

  it("applies admin utm_content for admin role with existing query params", () => {
    const u = new URL(buildCtaUrl(baseUrl, "admin"));
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.admin);
    expect(u.searchParams.get("ref")).toBe("email");
  });

  it("applies moderator utm_content for moderator role", () => {
    const u = new URL(buildCtaUrl(baseUrl, "moderator"));
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.moderator);
  });

  it("applies default utm_content for null role", () => {
    const u = new URL(buildCtaUrl(baseUrl, null));
    expect(u.searchParams.get("utm_content")).toBe(DEFAULT_UTM_CONTENT);
  });

  it("applies default utm_content for unknown role", () => {
    const u = new URL(buildCtaUrl(baseUrl, "intern"));
    expect(u.searchParams.get("utm_content")).toBe(DEFAULT_UTM_CONTENT);
  });
});

describe("buildCtaUrl - special characters & encoding", () => {
  it("handles URL-encoded query values correctly", () => {
    const result = buildCtaUrl(
      "https://example.com?q=hello%20world&tag=a%2Bb",
      "ceo",
    );
    const u = new URL(result);
    expect(u.searchParams.get("q")).toBe("hello world");
    expect(u.searchParams.get("tag")).toBe("a+b");
  });

  it("handles URLs with port numbers", () => {
    const result = buildCtaUrl("https://example.com:8443/path", "admin");
    const u = new URL(result);
    expect(u.port).toBe("8443");
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.admin);
  });
});

describe("buildCtaUrl - relative URLs", () => {
  it("keeps relative paths relative and adds UTM params", () => {
    const result = buildCtaUrl("/funnel/5s-diagnostic-starter", "admin");
    expect(result.startsWith("/funnel/5s-diagnostic-starter?")).toBe(true);
    expect(result).toContain("utm_source=admin_dashboard");
    expect(result).toContain(`utm_content=${ROLE_UTM_CONTENT.admin}`);
  });

  it("preserves existing query params on relative paths", () => {
    const result = buildCtaUrl("/funnel/x?test=1", "ceo");
    expect(result.startsWith("/funnel/x?")).toBe(true);
    expect(result).toContain("test=1");
    expect(result).toContain(`utm_content=${ROLE_UTM_CONTENT.ceo}`);
  });

  it("preserves hash fragments on relative paths", () => {
    const result = buildCtaUrl("/funnel/x#hero", "ceo");
    expect(result).toContain("#hero");
    expect(result).toContain("utm_source=admin_dashboard");
  });
});

describe("buildCtaUrl - campaign overrides", () => {
  it("uses custom campaign when provided", () => {
    const u = new URL(
      buildCtaUrl("https://example.com", "admin", { campaign: "admin_funnels_list" }),
    );
    expect(u.searchParams.get("utm_campaign")).toBe("admin_funnels_list");
    expect(u.searchParams.get("utm_source")).toBe("admin_dashboard");
  });

  it("uses custom source/medium/campaign together", () => {
    const u = new URL(
      buildCtaUrl("https://example.com", "ceo", {
        source: "marketing_dashboard",
        medium: "kpi_card",
        campaign: "leads_widget",
      }),
    );
    expect(u.searchParams.get("utm_source")).toBe("marketing_dashboard");
    expect(u.searchParams.get("utm_medium")).toBe("kpi_card");
    expect(u.searchParams.get("utm_campaign")).toBe("leads_widget");
    expect(u.searchParams.get("utm_content")).toBe(ROLE_UTM_CONTENT.ceo);
  });
});
