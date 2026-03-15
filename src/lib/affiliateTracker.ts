/**
 * Affiliate tracking utility.
 * Stores affiliate code from URL ?ref= param in cookie, tracks clicks,
 * and provides conversion attribution.
 */
import { supabase } from "@/integrations/supabase/client";

const COOKIE_NAME = "cl_affiliate";
const COOKIE_DAYS = 30;

export function captureAffiliateRef(): string | null {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");

  if (ref) {
    // Store in cookie for attribution
    const expires = new Date(Date.now() + COOKIE_DAYS * 86400000).toUTCString();
    document.cookie = `${COOKIE_NAME}=${ref}; expires=${expires}; path=/; SameSite=Lax`;

    // Track the click
    supabase.functions.invoke("affiliate", {
      body: {
        action: "track_click",
        affiliate_code: ref,
        landing_page: window.location.pathname,
        referrer_url: document.referrer || null,
        utm_source: params.get("utm_source"),
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
      },
    }).catch(() => {}); // Silent fail

    return ref;
  }

  return getStoredAffiliate();
}

export function getStoredAffiliate(): string | null {
  const match = document.cookie.match(new RegExp(`${COOKIE_NAME}=([^;]+)`));
  return match ? match[1] : null;
}

export async function recordAffiliateConversion(params: {
  customer_email: string;
  product_name: string;
  product_type: "book" | "course" | "consulting" | "membership" | "funnel_product";
  sale_amount_cents: number;
  stripe_payment_id?: string;
  funnel_id?: string;
}) {
  const affiliateCode = getStoredAffiliate();
  if (!affiliateCode) return null;

  try {
    const { data } = await supabase.functions.invoke("affiliate", {
      body: {
        action: "record_conversion",
        affiliate_code: affiliateCode,
        ...params,
      },
    });
    return data;
  } catch {
    return null;
  }
}
