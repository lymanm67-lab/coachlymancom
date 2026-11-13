import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function getServiceClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );
}

// ── Device Fingerprint Generator ──
function generateDeviceFingerprint(req: Request): string {
  const ua = req.headers.get("user-agent") || "";
  const accept = req.headers.get("accept") || "";
  const lang = req.headers.get("accept-language") || "";
  const encoding = req.headers.get("accept-encoding") || "";
  // Create a simple hash from browser characteristics
  const raw = `${ua}|${accept}|${lang}|${encoding}`;
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const chr = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + chr;
    hash |= 0;
  }
  return `fp_${Math.abs(hash).toString(36)}`;
}

// ── Fraud Detection Helpers ──
async function isDuplicateClick(sb: any, affiliateId: string, ip: string, userAgent: string, fingerprint: string): Promise<boolean> {
  const tenMinAgo = new Date(Date.now() - 10 * 60000).toISOString();
  // Check IP+UA combo
  const { data: ipMatch } = await sb.from("affiliate_clicks")
    .select("id")
    .eq("affiliate_id", affiliateId)
    .eq("ip_address", ip)
    .gte("clicked_at", tenMinAgo)
    .limit(1);
  if (ipMatch && ipMatch.length > 0) return true;

  // Check device fingerprint (catches same device with different IP/VPN)
  if (fingerprint) {
    const { data: fpMatch } = await sb.from("affiliate_clicks")
      .select("id")
      .eq("affiliate_id", affiliateId)
      .eq("device_fingerprint", fingerprint)
      .gte("clicked_at", tenMinAgo)
      .limit(1);
    if (fpMatch && fpMatch.length > 0) return true;
  }

  return false;
}

async function isSelfReferral(sb: any, affiliateId: string, customerEmail: string): Promise<boolean> {
  const { data: affiliate } = await sb.from("affiliates")
    .select("email, user_id")
    .eq("id", affiliateId)
    .single();
  if (!affiliate) return false;
  if (affiliate.email?.toLowerCase() === customerEmail?.toLowerCase()) return true;
  if (affiliate.user_id) {
    const { data: userData } = await sb.auth.admin.getUserById(affiliate.user_id);
    if (userData?.user?.email?.toLowerCase() === customerEmail?.toLowerCase()) return true;
  }
  return false;
}

async function checkClickVelocity(sb: any, affiliateId: string, ip: string): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
  const { count } = await sb.from("affiliate_clicks")
    .select("id", { count: "exact", head: true })
    .eq("affiliate_id", affiliateId)
    .eq("ip_address", ip)
    .gte("clicked_at", oneHourAgo);
  return (count || 0) > 20;
}

// Check device fingerprint across ALL affiliates (same device, multiple accounts)
async function checkCrossAccountFingerprint(sb: any, affiliateId: string, fingerprint: string): Promise<boolean> {
  if (!fingerprint) return false;
  const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
  const { data } = await sb.from("affiliate_clicks")
    .select("affiliate_id")
    .neq("affiliate_id", affiliateId)
    .eq("device_fingerprint", fingerprint)
    .gte("clicked_at", oneHourAgo)
    .limit(1);
  return (data && data.length > 0);
}

// ── Notification Helper (supports in-app + email) ──
async function notifyAffiliate(sb: any, affiliateId: string, notification: { type: string; title: string; body?: string; link?: string }) {
  const { data: affiliate } = await sb.from("affiliates")
    .select("user_id, email, name, notify_via_email, notify_in_app")
    .eq("id", affiliateId).single();
  if (!affiliate) return;

  // In-app notification
  if (affiliate.notify_in_app !== false && affiliate.user_id) {
    await sb.from("notifications").insert({
      user_id: affiliate.user_id,
      type: notification.type,
      title: notification.title,
      body: notification.body || null,
      link: notification.link || "/affiliate/dashboard",
      read: false,
    }).catch(() => {});
  }

  // Email notification
  if (affiliate.notify_via_email !== false && affiliate.email) {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (resendKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "Coach Lyman Partners <partners@coachlymancom.lovable.app>",
            to: affiliate.email,
            subject: notification.title.replace(/[^\x20-\x7E]/g, "").trim(),
            html: `<div style="font-family:system-ui,sans-serif;max-width:560px;margin:0 auto;padding:32px 24px;">
              <h2 style="color:#1a1a2e;margin:0 0 16px;">${notification.title}</h2>
              ${notification.body ? `<p style="color:#4a5568;line-height:1.6;margin:0 0 24px;">${notification.body}</p>` : ""}
              <a href="https://coachlymancom.lovable.app${notification.link || "/affiliate/dashboard"}" style="display:inline-block;background:#1a1a2e;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;">View Dashboard</a>
              <p style="color:#a0aec0;font-size:12px;margin:24px 0 0;">You're receiving this because you're a CoachLyman partner. <a href="https://coachlymancom.lovable.app/affiliate/dashboard" style="color:#a0aec0;">Manage preferences</a></p>
            </div>`,
          }),
        });
      } catch (e) {
        console.error("Email notification failed:", e);
      }
    }
  }
}

// ── Commission Engine: resolve the best matching rule ──
async function resolveCommission(
  sb: any,
  affiliateId: string,
  productType: string,
  saleAmountCents: number,
) {
  const { data: aff } = await sb.from("affiliates")
    .select("lane, tier, custom_commission_pct")
    .eq("id", affiliateId)
    .single();

  if (aff?.custom_commission_pct) {
    const pct = Number(aff.custom_commission_pct);
    return {
      commissionPct: pct,
      commissionCents: Math.round(saleAmountCents * (pct / 100)),
      commissionType: "one_time_percentage",
      ruleId: null,
      refundHoldDays: 30,
      cookieDays: 30,
      attribution: "last_click",
      qualifyingAction: "purchase_completed",
    };
  }

  const { data: rules } = await sb.from("affiliate_commission_rules")
    .select("*")
    .eq("is_active", true)
    .eq("offer_type", productType)
    .order("priority", { ascending: false });

  if (!rules || rules.length === 0) {
    const { data: fallback } = await sb.from("affiliate_commission_rules")
      .select("*")
      .eq("is_active", true)
      .eq("offer_type", productType)
      .limit(1)
      .single();

    if (!fallback) {
      return {
        commissionPct: 25,
        commissionCents: Math.round(saleAmountCents * 0.25),
        commissionType: "one_time_percentage",
        ruleId: null,
        refundHoldDays: 30,
        cookieDays: 30,
        attribution: "last_click",
        qualifyingAction: "purchase_completed",
      };
    }
  }

  let bestRule = rules![0];
  let bestScore = 0;
  for (const rule of rules!) {
    let score = 0;
    if (rule.lane === aff?.lane) score += 10;
    if (rule.tier === aff?.tier) score += 5;
    if (!rule.lane && !rule.tier) score += 1;
    if (saleAmountCents >= (rule.min_order_cents || 0)) score += 1;
    if (score > bestScore) { bestScore = score; bestRule = rule; }
  }

  let bonusPct = 0;
  if (aff?.tier) {
    const { data: tierRule } = await sb.from("affiliate_tier_rules")
      .select("commission_bonus_pct")
      .eq("tier", aff.tier)
      .eq("is_active", true)
      .limit(1)
      .single();
    if (tierRule?.commission_bonus_pct) bonusPct = Number(tierRule.commission_bonus_pct);
  }

  const baseValue = Number(bestRule.commission_value);
  const isPercentage = bestRule.commission_type.includes("percentage") || bestRule.commission_type.includes("revenue");
  const effectivePct = isPercentage ? baseValue + bonusPct : 0;
  const commissionCents = isPercentage
    ? Math.round(saleAmountCents * (effectivePct / 100))
    : Math.round(baseValue);

  const finalCents = bestRule.max_commission_cents
    ? Math.min(commissionCents, bestRule.max_commission_cents)
    : commissionCents;

  return {
    commissionPct: effectivePct || baseValue,
    commissionCents: finalCents,
    commissionType: bestRule.commission_type,
    ruleId: bestRule.id,
    refundHoldDays: bestRule.refund_hold_days || 30,
    cookieDays: bestRule.cookie_duration_days || 30,
    attribution: bestRule.attribution || "last_click",
    qualifyingAction: bestRule.qualifying_action || "purchase_completed",
    isRecurring: bestRule.commission_type === "recurring_percentage",
    clawbackOnRefund: bestRule.clawback_on_refund ?? true,
    clawbackOnChargeback: bestRule.clawback_on_chargeback ?? true,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const sb = getServiceClient();

  try {
    const body = await req.json();
    const { action } = body;

    // ── REGISTER ──
    if (action === "register") {
      const { email, name, company_name, bio, website_url } = body;
      if (!email || !name) throw new Error("Email and name required");

      const { data: existing } = await sb.from("affiliates").select("id").eq("email", email).single();
      if (existing) throw new Error("Already registered as affiliate");

      const { data: authUser } = await sb.auth.admin.listUsers();
      const matchedUser = authUser?.users?.find((u: any) => u.email === email);

      const { data: affiliate, error } = await sb.from("affiliates").insert({
        email, name,
        company_name: company_name || null,
        bio: bio || null,
        website_url: website_url || null,
        user_id: matchedUser?.id || null,
        status: "active",
        lane: "affiliate",
        tier: "starter",
      }).select().single();

      if (error) throw error;

      if (affiliate) {
        await notifyAffiliate(sb, affiliate.id, {
          type: "affiliate_welcome",
          title: "Welcome to the Partner Program! 🎉",
          body: "Your partner account is active. Start sharing your links to earn commissions.",
          link: "/affiliate/dashboard",
        });
      }

      return new Response(JSON.stringify({ success: true, affiliate }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── TRACK CLICK (with fraud detection + device fingerprinting) ──
    if (action === "track_click") {
      const { affiliate_code, funnel_id, landing_page, referrer_url } = body;
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
      const userAgent = req.headers.get("user-agent") || "";
      const fingerprint = generateDeviceFingerprint(req);

      const { data: affiliate } = await sb.from("affiliates")
        .select("id, user_id, fraud_flag")
        .eq("affiliate_code", affiliate_code)
        .eq("status", "active")
        .single();

      if (!affiliate) throw new Error("Invalid affiliate code");

      // ── Fraud checks ──
      // 1. Duplicate click (same IP+UA or same device fingerprint within 10 min)
      const duplicate = await isDuplicateClick(sb, affiliate.id, ip, userAgent, fingerprint);
      if (duplicate) {
        return new Response(JSON.stringify({ success: true, click_id: null, deduplicated: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // 2. Click velocity (>20 from same IP in 1 hour)
      const highVelocity = await checkClickVelocity(sb, affiliate.id, ip);
      if (highVelocity && !affiliate.fraud_flag) {
        await sb.from("affiliates").update({ fraud_flag: true, fraud_notes: `High click velocity detected from IP ${ip} at ${new Date().toISOString()}` }).eq("id", affiliate.id);
        await notifyAffiliate(sb, affiliate.id, {
          type: "affiliate_fraud_alert",
          title: "⚠️ Account Under Review",
          body: "Unusual click activity was detected. Your account is under review.",
        });
      }

      // 3. Cross-account fingerprint check (same device clicking for multiple affiliates)
      const crossAccount = await checkCrossAccountFingerprint(sb, affiliate.id, fingerprint);
      if (crossAccount && !affiliate.fraud_flag) {
        await sb.from("affiliates").update({
          fraud_flag: true,
          fraud_notes: `Cross-account device fingerprint detected (${fingerprint}) at ${new Date().toISOString()}`,
        }).eq("id", affiliate.id);
        await notifyAffiliate(sb, affiliate.id, {
          type: "affiliate_fraud_alert",
          title: "⚠️ Suspicious Device Activity",
          body: "The same device was detected generating clicks for multiple partner accounts.",
        });
      }

      const { data: click } = await sb.from("affiliate_clicks").insert({
        affiliate_id: affiliate.id,
        funnel_id: funnel_id || null,
        landing_page: landing_page || null,
        ip_address: ip,
        user_agent: userAgent,
        device_fingerprint: fingerprint,
        referrer_url: referrer_url || null,
        utm_source: body.utm_source || null,
        utm_medium: body.utm_medium || null,
        utm_campaign: body.utm_campaign || null,
      }).select("id").single();

      const { data: aff } = await sb.from("affiliates").select("total_clicks").eq("id", affiliate.id).single();
      await sb.from("affiliates").update({
        total_clicks: (aff?.total_clicks || 0) + 1,
        last_active_at: new Date().toISOString(),
        is_dormant: false,
        dormant_since: null,
      }).eq("id", affiliate.id);

      return new Response(JSON.stringify({ success: true, click_id: click?.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── RECORD CONVERSION (with self-referral check + notifications) ──
    if (action === "record_conversion") {
      // Sales are recorded by the payment system or an admin, never by a visitor's browser.
      const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
      if (!__auth.ok) {
        return new Response(JSON.stringify({ error: __auth.error }), {
          status: __auth.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { affiliate_code, customer_email, product_name, product_type, sale_amount_cents, stripe_payment_id, coupon_code, partner_code } = body;

      const { data: affiliate } = await sb.from("affiliates")
        .select("id, custom_commission_pct, fraud_flag, payout_hold")
        .eq("affiliate_code", affiliate_code)
        .single();
      if (!affiliate) throw new Error("Invalid affiliate");

      if (customer_email) {
        const selfRef = await isSelfReferral(sb, affiliate.id, customer_email);
        if (selfRef) {
          console.warn(`[FRAUD] Self-referral blocked: affiliate ${affiliate.id} → ${customer_email}`);
          return new Response(JSON.stringify({ success: false, error: "Self-referral detected", blocked: true }), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
      }

      const commission = await resolveCommission(sb, affiliate.id, product_type || "digital_product", sale_amount_cents || 0);

      const cookieCutoff = new Date(Date.now() - commission.cookieDays * 86400000).toISOString();
      const { data: click } = await sb.from("affiliate_clicks")
        .select("id")
        .eq("affiliate_id", affiliate.id)
        .gte("clicked_at", cookieCutoff)
        .order("clicked_at", { ascending: false })
        .limit(1)
        .single();

      const refundHoldUntil = new Date(Date.now() + commission.refundHoldDays * 86400000).toISOString();
      const initialStatus = affiliate.fraud_flag ? "fraud_review" : "pending";

      await sb.from("affiliate_conversions").insert({
        affiliate_id: affiliate.id,
        click_id: click?.id || null,
        customer_email,
        product_name: product_name || "Product",
        product_type: product_type || "digital_product",
        sale_amount_cents: sale_amount_cents || 0,
        commission_pct: commission.commissionPct,
        commission_cents: commission.commissionCents,
        stripe_payment_id: stripe_payment_id || null,
        funnel_id: body.funnel_id || null,
        status: initialStatus,
        commission_rule_id: commission.ruleId,
        qualifying_action: commission.qualifyingAction,
        attribution_model: commission.attribution,
        refund_hold_until: refundHoldUntil,
        is_recurring: commission.isRecurring || false,
        coupon_code: coupon_code || null,
        partner_code: partner_code || null,
        fraud_flagged: affiliate.fraud_flag || false,
      });

      const { data: aff } = await sb.from("affiliates").select("total_conversions, total_earned_cents").eq("id", affiliate.id).single();
      await sb.from("affiliates").update({
        total_conversions: (aff?.total_conversions || 0) + 1,
        total_earned_cents: (aff?.total_earned_cents || 0) + commission.commissionCents,
        last_active_at: new Date().toISOString(),
        is_dormant: false,
        dormant_since: null,
      }).eq("id", affiliate.id);

      await notifyAffiliate(sb, affiliate.id, {
        type: "affiliate_conversion",
        title: `💰 New Conversion: $${(commission.commissionCents / 100).toFixed(2)} earned!`,
        body: `${product_name || "Product"} — ${customer_email?.replace(/(.{2}).*(@.*)/, "$1***$2") || "customer"}`,
        link: "/affiliate/dashboard",
      });

      return new Response(JSON.stringify({ success: true, commission_cents: commission.commissionCents, rule_id: commission.ruleId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── TRACK ASSET DOWNLOAD ──
    if (action === "track_asset_download") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: affiliate } = await sb.from("affiliates").select("id").eq("user_id", userData.user.id).single();
      if (!affiliate) throw new Error("Not a partner");

      const { asset_id } = body;
      if (!asset_id) throw new Error("asset_id required");

      await sb.from("affiliate_asset_downloads").insert({
        asset_id,
        affiliate_id: affiliate.id,
      });

      // Increment download_count on the asset
      const { data: asset } = await sb.from("affiliate_assets").select("download_count").eq("id", asset_id).single();
      await sb.from("affiliate_assets").update({
        download_count: (asset?.download_count || 0) + 1,
      }).eq("id", asset_id);

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── UPDATE NOTIFICATION PREFERENCES ──
    if (action === "update_notification_prefs") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: affiliate } = await sb.from("affiliates").select("id").eq("user_id", userData.user.id).single();
      if (!affiliate) throw new Error("Not a partner");

      const { notify_via_email, notify_in_app } = body;
      await sb.from("affiliates").update({
        notify_via_email: notify_via_email ?? true,
        notify_in_app: notify_in_app ?? true,
      }).eq("id", affiliate.id);

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── PROCESS CLAWBACK ──
    if (action === "process_clawback") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: roles } = await sb.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles?.length) throw new Error("Unauthorized");

      const { conversion_id, reason, type } = body;
      const { data: conversion } = await sb.from("affiliate_conversions")
        .select("affiliate_id, commission_cents")
        .eq("id", conversion_id)
        .single();
      if (!conversion) throw new Error("Conversion not found");

      await sb.from("affiliate_clawbacks").insert({
        affiliate_id: conversion.affiliate_id,
        conversion_id,
        reason: reason || "Refund",
        type: type || "refund",
        amount_cents: conversion.commission_cents,
        original_commission_cents: conversion.commission_cents,
        status: "processed",
        processed_at: new Date().toISOString(),
        processed_by: userData.user.id,
      });

      await sb.from("affiliate_conversions").update({
        is_clawed_back: true,
        clawback_reason: reason || "Refund",
        status: "clawed_back",
      }).eq("id", conversion_id);

      const { data: aff } = await sb.from("affiliates").select("total_earned_cents").eq("id", conversion.affiliate_id).single();
      await sb.from("affiliates").update({
        total_earned_cents: Math.max(0, (aff?.total_earned_cents || 0) - conversion.commission_cents),
      }).eq("id", conversion.affiliate_id);

      await notifyAffiliate(sb, conversion.affiliate_id, {
        type: "affiliate_clawback",
        title: "Commission Adjustment",
        body: `A commission of $${(conversion.commission_cents / 100).toFixed(2)} was adjusted. Reason: ${reason || "Refund"}`,
        link: "/affiliate/dashboard",
      });

      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── STRIPE CONNECT ONBOARDING ──
    if (action === "connect_onboard") {
      const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
      if (!stripeKey) throw new Error("Stripe not configured");

      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: affiliate } = await sb.from("affiliates").select("*").eq("user_id", userData.user.id).single();
      if (!affiliate) throw new Error("Not a partner");

      const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

      let connectId = affiliate.stripe_connect_id;
      if (!connectId) {
        const account = await stripe.accounts.create({
          type: "express",
          email: affiliate.email,
          metadata: { affiliate_id: affiliate.id, lane: affiliate.lane, tier: affiliate.tier },
        });
        connectId = account.id;
        await sb.from("affiliates").update({ stripe_connect_id: connectId }).eq("id", affiliate.id);
      }

      const origin = req.headers.get("origin") || req.headers.get("referer")?.replace(/\/+$/, "") || Deno.env.get("SITE_URL") || "https://coachlymancom.lovable.app";
      const accountLink = await stripe.accountLinks.create({
        account: connectId,
        refresh_url: `${origin}/affiliate/dashboard`,
        return_url: `${origin}/affiliate/dashboard?onboarded=true`,
        type: "account_onboarding",
      });

      return new Response(JSON.stringify({ success: true, url: accountLink.url }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── CREATE PAYOUT (with notification) ──
    if (action === "create_payout") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: roles } = await sb.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles?.length) throw new Error("Unauthorized");

      const { affiliate_id, amount_cents, period_start, period_end } = body;

      const { data: affiliate } = await sb.from("affiliates")
        .select("stripe_connect_id, stripe_onboarding_complete, total_paid_cents, payout_hold, fraud_flag")
        .eq("id", affiliate_id)
        .single();

      if (affiliate?.payout_hold) throw new Error("Payout is on hold for this partner");
      if (affiliate?.fraud_flag) throw new Error("Partner is flagged for fraud review");
      if (!affiliate?.stripe_connect_id) throw new Error("Partner has no Stripe Connect account");

      const { data: config } = await sb.from("affiliate_payout_config").select("min_payout_threshold_cents, require_payout_approval").limit(1).single();
      if (config && amount_cents < config.min_payout_threshold_cents) {
        throw new Error(`Amount below minimum payout threshold of $${(config.min_payout_threshold_cents / 100).toFixed(2)}`);
      }

      const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
      let transferId = null;
      if (stripeKey && affiliate.stripe_connect_id) {
        const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
        try {
          const transfer = await stripe.transfers.create({
            amount: amount_cents,
            currency: "usd",
            destination: affiliate.stripe_connect_id,
            description: `Partner payout ${new Date().toISOString().slice(0, 7)}`,
          });
          transferId = transfer.id;
        } catch (err) {
          console.error("Stripe transfer failed:", err);
        }
      }

      await sb.from("affiliate_payouts").insert({
        affiliate_id,
        amount_cents,
        stripe_transfer_id: transferId,
        status: transferId ? "paid" : "pending",
        paid_at: transferId ? new Date().toISOString() : null,
        period_start: period_start || null,
        period_end: period_end || null,
      });

      await sb.from("affiliates").update({
        total_paid_cents: (affiliate.total_paid_cents || 0) + amount_cents,
      }).eq("id", affiliate_id);

      await sb.from("affiliate_conversions")
        .update({ status: "paid", approved_at: new Date().toISOString(), approved_by: userData.user.id })
        .eq("affiliate_id", affiliate_id)
        .eq("status", "approved");

      await notifyAffiliate(sb, affiliate_id, {
        type: "affiliate_payout",
        title: `💸 Payout Sent: $${(amount_cents / 100).toFixed(2)}`,
        body: transferId ? "Your payout has been sent via Stripe." : "Your payout is being processed.",
        link: "/affiliate/dashboard",
      });

      return new Response(JSON.stringify({ success: true, transfer_id: transferId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── GET AFFILIATE STATS ──
    if (action === "get_stats") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: affiliate } = await sb.from("affiliates").select("*").eq("user_id", userData.user.id).single();
      if (!affiliate) throw new Error("Not a partner");

      const { data: conversions } = await sb.from("affiliate_conversions")
        .select("*").eq("affiliate_id", affiliate.id)
        .order("converted_at", { ascending: false }).limit(50);

      const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
      const { data: clicks } = await sb.from("affiliate_clicks")
        .select("clicked_at, landing_page, funnel_id")
        .eq("affiliate_id", affiliate.id).gte("clicked_at", thirtyDaysAgo)
        .order("clicked_at", { ascending: false }).limit(100);

      const { data: payouts } = await sb.from("affiliate_payouts")
        .select("*").eq("affiliate_id", affiliate.id)
        .order("created_at", { ascending: false }).limit(20);

      // Fetch marketing assets sorted by popularity (download_count)
      const { data: assets } = await sb.from("affiliate_assets")
        .select("*")
        .eq("is_active", true)
        .order("download_count", { ascending: false });

      return new Response(JSON.stringify({
        success: true, affiliate, conversions: conversions || [], clicks: clicks || [], payouts: payouts || [], assets: assets || [],
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[AFFILIATE]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
