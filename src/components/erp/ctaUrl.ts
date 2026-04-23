/**
 * CTA URL building utilities for the CEO Dashboard.
 * Extracted to a standalone module so the UTM merge + role mapping
 * logic can be unit-tested independently of React.
 */

/* ── Role → utm_content mapping (single source of truth) ── */
export const ROLE_UTM_CONTENT: Record<string, string> = {
  ceo: "5s_growth_accelerator_ceo",
  admin: "5s_growth_accelerator_admin",
  moderator: "5s_growth_accelerator_moderator",
  user: "5s_growth_accelerator_user",
};

/**
 * Fallback used when the user's role is missing, empty, or not in
 * ROLE_UTM_CONTENT. Distinct from the explicit "ceo" value so analytics
 * can separate genuine CEO clicks from unattributed/unknown-role clicks.
 */
export const DEFAULT_UTM_CONTENT = "5s_growth_accelerator_unknown_role";

/**
 * localStorage key + change-event name for runtime overrides.
 * Overrides are merged on top of ROLE_UTM_CONTENT and persist per-browser.
 */
export const ROLE_UTM_OVERRIDES_KEY = "cta_role_utm_overrides_v1";
export const ROLE_UTM_OVERRIDES_EVENT = "cta-role-utm-overrides-changed";

const safeLocalStorage = (): Storage | null => {
  try {
    return typeof window !== "undefined" ? window.localStorage : null;
  } catch {
    return null;
  }
};

/** Read overrides from localStorage. Returns {} on any parse/storage failure. */
export const getRoleUtmOverrides = (): Record<string, string> => {
  const ls = safeLocalStorage();
  if (!ls) return {};
  try {
    const raw = ls.getItem(ROLE_UTM_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof k === "string" && typeof v === "string" && k.trim() && v.trim()) {
        out[k.trim().toLowerCase()] = v.trim();
      }
    }
    return out;
  } catch {
    return {};
  }
};

/** Persist overrides and notify listeners (same-tab + cross-tab). */
export const setRoleUtmOverrides = (overrides: Record<string, string>): void => {
  const ls = safeLocalStorage();
  if (!ls) return;
  try {
    const cleaned: Record<string, string> = {};
    for (const [k, v] of Object.entries(overrides)) {
      if (typeof k === "string" && typeof v === "string" && k.trim() && v.trim()) {
        cleaned[k.trim().toLowerCase()] = v.trim();
      }
    }
    ls.setItem(ROLE_UTM_OVERRIDES_KEY, JSON.stringify(cleaned));
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(ROLE_UTM_OVERRIDES_EVENT));
    }
  } catch {
    /* swallow */
  }
};

/** Clear all overrides and revert to defaults. */
export const clearRoleUtmOverrides = (): void => setRoleUtmOverrides({});

/**
 * Resolve a role string to its utm_content tag.
 * Always returns a non-empty string — falls back to DEFAULT_UTM_CONTENT
 * for null, undefined, empty/whitespace, or unrecognized roles.
 * Overrides from localStorage take precedence over the built-in mapping.
 */
export const getUtmContentForRole = (role: string | null | undefined): string => {
  if (typeof role !== "string") return DEFAULT_UTM_CONTENT;
  const normalized = role.trim().toLowerCase();
  if (!normalized) return DEFAULT_UTM_CONTENT;
  const overrides = getRoleUtmOverrides();
  return overrides[normalized] ?? ROLE_UTM_CONTENT[normalized] ?? DEFAULT_UTM_CONTENT;
};

/**
 * Optional overrides for the UTM tracking parameters.
 * Defaults match the CEO Dashboard primary CTA so all admin/marketing
 * funnel CTAs share consistent attribution unless they need to differ.
 */
export interface CtaUrlOptions {
  source?: string;   // utm_source (default: admin_dashboard)
  medium?: string;   // utm_medium (default: internal_cta)
  campaign?: string; // utm_campaign (default: ceo_primary)
}

/**
 * Build the final CTA URL with UTM params merged.
 * - Normalizes missing protocol (adds https://)
 * - Preserves any existing query params on the source URL
 * - Overrides utm_* params with our admin-dashboard tracking values
 * - Falls back to manual concatenation if URL parsing fails
 */
export const buildCtaUrl = (
  rawUrl: string | null | undefined,
  role: string | null | undefined,
  options: CtaUrlOptions = {},
): string => {
  const utmContent = getUtmContentForRole(role);
  const utmSource = options.source ?? "admin_dashboard";
  const utmMedium = options.medium ?? "internal_cta";
  const utmCampaign = options.campaign ?? "ceo_primary";

  try {
    let normalizedUrl = (rawUrl ?? "").trim();
    if (!normalizedUrl) return "#";

    // Relative URLs (e.g. "/funnel/slug") — parse against a placeholder
    // origin, mutate searchParams, then strip origin back off so the
    // returned href stays relative.
    const isRelative = normalizedUrl.startsWith("/") || normalizedUrl.startsWith("?") || normalizedUrl.startsWith("#");
    if (isRelative) {
      const u = new URL(normalizedUrl, "https://placeholder.local");
      u.searchParams.set("utm_source", utmSource);
      u.searchParams.set("utm_medium", utmMedium);
      u.searchParams.set("utm_campaign", utmCampaign);
      u.searchParams.set("utm_content", utmContent);
      return u.pathname + u.search + u.hash;
    }

    if (!/^https?:\/\//i.test(normalizedUrl)) {
      normalizedUrl = `https://${normalizedUrl}`;
    }
    const u = new URL(normalizedUrl);
    u.searchParams.set("utm_source", utmSource);
    u.searchParams.set("utm_medium", utmMedium);
    u.searchParams.set("utm_campaign", utmCampaign);
    u.searchParams.set("utm_content", utmContent);
    return u.toString();
  } catch {
    if (!rawUrl || typeof rawUrl !== "string") return "#";
    const separator = rawUrl.includes("?") ? "&" : "?";
    return `${rawUrl}${separator}utm_source=${encodeURIComponent(utmSource)}&utm_medium=${encodeURIComponent(utmMedium)}&utm_campaign=${encodeURIComponent(utmCampaign)}&utm_content=${encodeURIComponent(utmContent)}`;
  }
};
