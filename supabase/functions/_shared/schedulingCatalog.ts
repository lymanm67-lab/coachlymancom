export interface CatalogHost {
  id: string;
  slug: string;
  active: boolean;
  display_name: string;
  bio: string | null;
  avatar_url: string | null;
  timezone: string;
}

export interface CatalogEvent {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  location_type: string | null;
  price_cents: number | null;
  host_id: string;
  brand: "coaching" | "consulting" | "faith" | null;
}

export interface CatalogRow extends CatalogEvent {
  active: boolean;
  scheduling_hosts: CatalogHost | null;
}

// Construct the response field by field: neither private host fields nor
// additional event fields can reach the public catalog through object spreads.
export function publicSchedulingCatalog(rows: CatalogRow[]) {
  const hosts = new Map<string, Omit<CatalogHost, "active">>();
  const events: CatalogEvent[] = [];
  for (const row of rows) {
    const host = row.scheduling_hosts;
    if (!row.active || !row.slug?.trim() || !host?.active || !host.slug?.trim()) continue;
    hosts.set(host.id, {
      id: host.id, slug: host.slug, display_name: host.display_name,
      bio: host.bio, avatar_url: host.avatar_url, timezone: host.timezone,
    });
    events.push({
      id: row.id, slug: row.slug, title: row.title, description: row.description,
      duration_minutes: row.duration_minutes, location_type: row.location_type,
      price_cents: row.price_cents, host_id: row.host_id, brand: row.brand,
    });
  }
  return { hosts: [...hosts.values()], events };
}

export function eventsForBrand(events: CatalogEvent[], brand: CatalogEvent["brand"]) {
  if (!brand) return [];
  return events.filter((event) => (event.brand || "coaching") === brand);
}