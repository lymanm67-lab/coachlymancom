import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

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

// ── Commission Engine: resolve the best matching rule ──
async function resolveCommission(
  sb: any,
  affiliateId: string,
  productType: string,
  saleAmountCents: number,
) {
  // Get affiliate lane/tier and custom commission
  const { data: aff } = await sb.from("affiliates")
    .select("lane, tier, custom_commission_pct")
    .eq("id", affiliateId)
    .single();

  // If custom commission set, use that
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

  // Find best matching commission rule (priority order: lane+tier > lane > tier > generic)
  const { data: rules } = await sb.from("affiliate_commission_rules")
    .select("*")
    .eq("is_active", true)
    .eq("offer_type", productType)
    .order("priority", { ascending: false });

  if (!rules || rules.length === 0) {
    // Fallback: get any rule for this offer type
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

  // Score and pick best rule
  let bestRule = rules![0];
  let bestScore = 0;
  for (const rule of rules!) {
    let score = 0;
    if (rule.lane === aff?.lane) score += 10;
    if (rule.tier === aff?.tier) score += 5;
    if (!rule.lane && !rule.tier) score += 1; // generic fallback
    if (saleAmountCents >= (rule.min_order_cents || 0)) score += 1;
    if (score > bestScore) { bestScore = score; bestRule = rule; }
  }

  // Check tier bonus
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
    : Math.round(baseValue); // flat bounty stored in cents

  // Cap if max set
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

    // ── REGISTER (legacy — kept for backward compat, applications are now preferred) ──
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

      return new Response(JSON.stringify({ success: true, affiliate }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── TRACK CLICK ──
    if (action === "track_click") {
      const { affiliate_code, funnel_id, landing_page, referrer_url } = body;
      const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
      const userAgent = req.headers.get("user-agent") || "";

      const { data: affiliate } = await sb.from("affiliates")
        .select("id")
        .eq("affiliate_code", affiliate_code)
        .eq("status", "active")
        .single();

      if (!affiliate) throw new Error("Invalid affiliate code");

      const { data: click } = await sb.from("affiliate_clicks").insert({
        affiliate_id: affiliate.id,
        funnel_id: funnel_id || null,
        landing_page: landing_page || null,
        ip_address: ip,
        user_agent: userAgent,
        referrer_url: referrer_url || null,
        utm_source: body.utm_source || null,
        utm_medium: body.utm_medium || null,
        utm_campaign: body.utm_campaign || null,
      }).select("id").single();

      // Update click count and last_active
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

    // ── RECORD CONVERSION (with new commission engine) ──
    if (action === "record_conversion") {
      const { affiliate_code, customer_email, product_name, product_type, sale_amount_cents, stripe_payment_id, coupon_code, partner_code } = body;

      const { data: affiliate } = await sb.from("affiliates")
        .select("id, custom_commission_pct, fraud_flag, payout_hold")
        .eq("affiliate_code", affiliate_code)
        .single();
      if (!affiliate) throw new Error("Invalid affiliate");

      // Resolve commission using the rules engine
      const commission = await resolveCommission(sb, affiliate.id, product_type || "digital_product", sale_amount_cents || 0);

      // Find most recent click (within cookie window)
      const cookieCutoff = new Date(Date.now() - commission.cookieDays * 86400000).toISOString();
      const { data: click } = await sb.from("affiliate_clicks")
        .select("id")
        .eq("affiliate_id", affiliate.id)
        .gte("clicked_at", cookieCutoff)
        .order("clicked_at", { ascending: false })
        .limit(1)
        .single();

      // Calculate refund hold date
      const refundHoldUntil = new Date(Date.now() + commission.refundHoldDays * 86400000).toISOString();

      // Determine initial status (fraud-flagged affiliates go to manual review)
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

      // Update affiliate totals and activity
      const { data: aff } = await sb.from("affiliates").select("total_conversions, total_earned_cents").eq("id", affiliate.id).single();
      await sb.from("affiliates").update({
        total_conversions: (aff?.total_conversions || 0) + 1,
        total_earned_cents: (aff?.total_earned_cents || 0) + commission.commissionCents,
        last_active_at: new Date().toISOString(),
        is_dormant: false,
        dormant_since: null,
      }).eq("id", affiliate.id);

      return new Response(JSON.stringify({ success: true, commission_cents: commission.commissionCents, rule_id: commission.ruleId }), {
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

      // Create clawback record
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

      // Update conversion
      await sb.from("affiliate_conversions").update({
        is_clawed_back: true,
        clawback_reason: reason || "Refund",
        status: "clawed_back",
      }).eq("id", conversion_id);

      // Deduct from affiliate totals
      const { data: aff } = await sb.from("affiliates").select("total_earned_cents").eq("id", conversion.affiliate_id).single();
      await sb.from("affiliates").update({
        total_earned_cents: Math.max(0, (aff?.total_earned_cents || 0) - conversion.commission_cents),
      }).eq("id", conversion.affiliate_id);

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

      const origin = req.headers.get("origin") || "https://coachlymancom.lovable.app";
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

    // ── CREATE PAYOUT ──
    if (action === "create_payout") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: roles } = await sb.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles?.length) throw new Error("Unauthorized");

      const { affiliate_id, amount_cents, period_start, period_end } = body;

      // Check payout hold
      const { data: affiliate } = await sb.from("affiliates")
        .select("stripe_connect_id, stripe_onboarding_complete, total_paid_cents, payout_hold, fraud_flag")
        .eq("id", affiliate_id)
        .single();

      if (affiliate?.payout_hold) throw new Error("Payout is on hold for this partner");
      if (affiliate?.fraud_flag) throw new Error("Partner is flagged for fraud review");
      if (!affiliate?.stripe_connect_id) throw new Error("Partner has no Stripe Connect account");

      // Check min payout threshold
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

      // Mark approved conversions as paid
      await sb.from("affiliate_conversions")
        .update({ status: "paid", approved_at: new Date().toISOString(), approved_by: userData.user.id })
        .eq("affiliate_id", affiliate_id)
        .eq("status", "approved");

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

      return new Response(JSON.stringify({
        success: true, affiliate, conversions: conversions || [], clicks: clicks || [], payouts: payouts || [],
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
