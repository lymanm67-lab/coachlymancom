import { describe, expect, it } from "vitest";
import { eventsForBrand, publicSchedulingCatalog, type CatalogRow } from "../../supabase/functions/_shared/schedulingCatalog";

const row: CatalogRow = {
  id: "meeting", slug: "meeting-1778273929348", title: "30 Minute Meeting",
  description: null, duration_minutes: 30, location_type: "google_meet",
  price_cents: null, host_id: "host", brand: "coaching", active: true,
  scheduling_hosts: { id: "host", slug: "coach-lyman", active: true,
    display_name: "Coach Lyman", bio: null, avatar_url: null, timezone: "America/New_York" },
};

describe("public booking catalog", () => {
  it("lists only active appointments", () => {
    expect(publicSchedulingCatalog([row, { ...row, active: false }]).events).toHaveLength(1);
  });
  it("lists only active hosts", () => {
    expect(publicSchedulingCatalog([{ ...row, scheduling_hosts: { ...row.scheduling_hosts as NonNullable<CatalogRow['scheduling_hosts']>, active: false } }]).events).toEqual([]);
  });
  it("requires a published host slug", () => {
    expect(publicSchedulingCatalog([{ ...row, scheduling_hosts: { ...row.scheduling_hosts as NonNullable<CatalogRow['scheduling_hosts']>, slug: " " } }]).events).toEqual([]);
  });
  it("requires a published event slug", () => {
    expect(publicSchedulingCatalog([{ ...row, slug: "" }]).events).toEqual([]);
  });
  it("never returns private host or event fields", () => {
    const input = { ...row, stripe_price_id: "private-price", scheduling_hosts: {
      ...row.scheduling_hosts, google_refresh_token: "private-token", user_id: "private-user",
    } } as CatalogRow;
    const result = publicSchedulingCatalog([input]);
    expect(Object.keys(result.hosts[0]).sort()).toEqual(["id", "slug", "display_name", "bio", "avatar_url", "timezone"].sort());
    expect(Object.keys(result.events[0]).sort()).toEqual(["id", "slug", "title", "description", "duration_minutes", "location_type", "price_cents", "host_id", "brand"].sort());
  });
  it("uses the configured free 30-minute appointment without inventing another offer", () => {
    expect(eventsForBrand(publicSchedulingCatalog([row]).events, "coaching")).toEqual([{
      id: "meeting", slug: "meeting-1778273929348", title: "30 Minute Meeting", description: null,
      duration_minutes: 30, location_type: "google_meet", price_cents: null, host_id: "host", brand: "coaching",
    }]);
  });
  it("does not substitute coaching meetings for consulting", () => {
    expect(eventsForBrand(publicSchedulingCatalog([row]).events, "consulting")).toEqual([]);
  });
  it("does not fabricate offers for an empty catalog", () => {
    expect(eventsForBrand([], "faith")).toEqual([]);
  });
});