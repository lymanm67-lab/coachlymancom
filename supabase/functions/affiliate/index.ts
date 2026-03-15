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

      // Check existing
      const { data: existing } = await sb.from("affiliates").select("id").eq("email", email).single();
      if (existing) throw new Error("Already registered as affiliate");

      // Check if user has an account
      const { data: authUser } = await sb.auth.admin.listUsers();
      const matchedUser = authUser?.users?.find(u => u.email === email);

      const { data: affiliate, error } = await sb.from("affiliates").insert({
        email,
        name,
        company_name: company_name || null,
        bio: bio || null,
        website_url: website_url || null,
        user_id: matchedUser?.id || null,
        status: "active",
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

      // Increment click count
      await sb.rpc("increment" as any, { table_name: "affiliates", row_id: affiliate.id, column_name: "total_clicks" }).catch(() => {
        // Fallback
        sb.from("affiliates").update({ total_clicks: 1 }).eq("id", affiliate.id);
      });

      return new Response(JSON.stringify({ success: true, click_id: click?.id }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── RECORD CONVERSION ──
    if (action === "record_conversion") {
      const { affiliate_code, customer_email, product_name, product_type, sale_amount_cents, stripe_payment_id } = body;

      const { data: affiliate } = await sb.from("affiliates")
        .select("id, custom_commission_pct")
        .eq("affiliate_code", affiliate_code)
        .single();
      if (!affiliate) throw new Error("Invalid affiliate");

      // Get commission rate
      let commissionPct: number;
      if (affiliate.custom_commission_pct) {
        commissionPct = Number(affiliate.custom_commission_pct);
      } else {
        const { data: rate } = await sb.from("affiliate_commission_rates")
          .select("commission_pct")
          .eq("product_type", product_type || "book")
          .eq("is_active", true)
          .single();
        commissionPct = rate ? Number(rate.commission_pct) : 25;
      }

      const commissionCents = Math.round((sale_amount_cents || 0) * (commissionPct / 100));

      // Find most recent click from this affiliate
      const { data: click } = await sb.from("affiliate_clicks")
        .select("id")
        .eq("affiliate_id", affiliate.id)
        .order("clicked_at", { ascending: false })
        .limit(1)
        .single();

      await sb.from("affiliate_conversions").insert({
        affiliate_id: affiliate.id,
        click_id: click?.id || null,
        customer_email,
        product_name: product_name || "Product",
        product_type: product_type || "book",
        sale_amount_cents: sale_amount_cents || 0,
        commission_pct: commissionPct,
        commission_cents: commissionCents,
        stripe_payment_id: stripe_payment_id || null,
        funnel_id: body.funnel_id || null,
        status: "pending",
      });

      // Update affiliate totals
      const { data: aff } = await sb.from("affiliates").select("total_conversions, total_earned_cents").eq("id", affiliate.id).single();
      await sb.from("affiliates").update({
        total_conversions: (aff?.total_conversions || 0) + 1,
        total_earned_cents: (aff?.total_earned_cents || 0) + commissionCents,
      }).eq("id", affiliate.id);

      return new Response(JSON.stringify({ success: true, commission_cents: commissionCents }), {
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

      const { data: affiliate } = await sb.from("affiliates")
        .select("*")
        .eq("user_id", userData.user.id)
        .single();
      if (!affiliate) throw new Error("Not an affiliate");

      const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

      let connectId = affiliate.stripe_connect_id;
      if (!connectId) {
        const account = await stripe.accounts.create({
          type: "express",
          email: affiliate.email,
          metadata: { affiliate_id: affiliate.id },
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

      // Admin check
      const { data: roles } = await sb.from("user_roles")
        .select("role").eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles?.length) throw new Error("Unauthorized");

      const { affiliate_id, amount_cents, period_start, period_end } = body;
      const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");

      const { data: affiliate } = await sb.from("affiliates")
        .select("stripe_connect_id, stripe_onboarding_complete, total_paid_cents")
        .eq("id", affiliate_id)
        .single();

      if (!affiliate?.stripe_connect_id) throw new Error("Affiliate has no Stripe Connect account");

      let transferId = null;
      if (stripeKey && affiliate.stripe_connect_id) {
        const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });
        try {
          const transfer = await stripe.transfers.create({
            amount: amount_cents,
            currency: "usd",
            destination: affiliate.stripe_connect_id,
            description: `Affiliate payout ${new Date().toISOString().slice(0, 7)}`,
          });
          transferId = transfer.id;
        } catch (err) {
          console.error("Stripe transfer failed:", err);
          // Still create payout record as manual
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

      // Update total paid
      await sb.from("affiliates").update({
        total_paid_cents: (affiliate.total_paid_cents || 0) + amount_cents,
      }).eq("id", affiliate_id);

      // Approve pending conversions
      await sb.from("affiliate_conversions")
        .update({ status: "paid", approved_at: new Date().toISOString(), approved_by: userData.user.id })
        .eq("affiliate_id", affiliate_id)
        .eq("status", "approved");

      return new Response(JSON.stringify({ success: true, transfer_id: transferId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── GET AFFILIATE STATS (for dashboard) ──
    if (action === "get_stats") {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("Not authenticated");
      const token = authHeader.replace("Bearer ", "");
      const { data: userData } = await sb.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: affiliate } = await sb.from("affiliates")
        .select("*")
        .eq("user_id", userData.user.id)
        .single();
      if (!affiliate) throw new Error("Not an affiliate");

      // Get conversions
      const { data: conversions } = await sb.from("affiliate_conversions")
        .select("*")
        .eq("affiliate_id", affiliate.id)
        .order("converted_at", { ascending: false })
        .limit(50);

      // Get recent clicks (last 30 days)
      const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000).toISOString();
      const { data: clicks } = await sb.from("affiliate_clicks")
        .select("clicked_at, landing_page, funnel_id")
        .eq("affiliate_id", affiliate.id)
        .gte("clicked_at", thirtyDaysAgo)
        .order("clicked_at", { ascending: false })
        .limit(100);

      // Get payouts
      const { data: payouts } = await sb.from("affiliate_payouts")
        .select("*")
        .eq("affiliate_id", affiliate.id)
        .order("created_at", { ascending: false })
        .limit(20);

      return new Response(JSON.stringify({
        success: true,
        affiliate,
        conversions: conversions || [],
        clicks: clicks || [],
        payouts: payouts || [],
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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
