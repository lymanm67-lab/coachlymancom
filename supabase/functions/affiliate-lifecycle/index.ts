import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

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

const log = (step: string, details?: any) => {
  console.log(`[AFFILIATE-LIFECYCLE] ${step}`, details ? JSON.stringify(details) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  const sb = getServiceClient();

  try {
    const results: Record<string, any> = {};

    // ── 1. AUTO-DORMANCY ──
    log("Processing dormancy checks");
    const { data: config } = await sb.from("affiliate_payout_config")
      .select("dormancy_threshold_days, auto_dormancy_enabled, fraud_auto_hold_enabled")
      .limit(1).single();

    if (config?.auto_dormancy_enabled) {
      const dormancyCutoff = new Date(Date.now() - (config.dormancy_threshold_days || 90) * 86400000).toISOString();
      const { data: dormantPartners, error: dormErr } = await sb.from("affiliates")
        .update({
          is_dormant: true,
          dormant_since: new Date().toISOString(),
        })
        .eq("status", "active")
        .eq("is_dormant", false)
        .lt("last_active_at", dormancyCutoff)
        .not("last_active_at", "is", null)
        .select("id");

      results.dormancy = { marked: dormantPartners?.length || 0 };
      log("Dormancy complete", results.dormancy);
    }

    // ── 2. AUTO-TIER PROMOTION ──
    log("Processing tier promotions");
    const { data: tierRules } = await sb.from("affiliate_tier_rules")
      .select("*")
      .eq("is_active", true)
      .eq("is_manual_only", false)
      .order("min_sales", { ascending: false }); // Check highest tiers first

    if (tierRules && tierRules.length > 0) {
      // Get all active non-strategic affiliates
      const { data: activeAffiliates } = await sb.from("affiliates")
        .select("id, tier, total_conversions, total_earned_cents, trailing_90d_revenue_cents, total_qualified_appointments")
        .eq("status", "active")
        .neq("tier", "strategic");

      let promoted = 0;
      for (const aff of activeAffiliates || []) {
        // Find highest qualifying tier
        let bestTier = "starter";
        for (const rule of tierRules) {
          if (rule.is_manual_only) continue;
          const meetsSales = (aff.total_conversions || 0) >= (rule.min_sales || 0);
          const meetsRevenue = (aff.total_earned_cents || 0) >= (rule.min_revenue_cents || 0);
          if (meetsSales || meetsRevenue) {
            bestTier = rule.tier;
            break; // Highest first, so first match wins
          }
        }

        // Only promote (never demote automatically)
        const tierOrder = ["starter", "growth", "elite", "strategic"];
        if (tierOrder.indexOf(bestTier) > tierOrder.indexOf(aff.tier)) {
          await sb.from("affiliates").update({
            tier: bestTier,
            tier_promoted_at: new Date().toISOString(),
          }).eq("id", aff.id);
          promoted++;
          log(`Promoted affiliate ${aff.id} from ${aff.tier} to ${bestTier}`);
        }
      }
      results.tier_promotions = { promoted };
    }

    // ── 3. AUTO-FRAUD HOLD ──
    if (config?.fraud_auto_hold_enabled) {
      log("Processing fraud holds");
      // Hold payouts for fraud-flagged affiliates
      const { data: flagged } = await sb.from("affiliates")
        .update({ payout_hold: true, payout_hold_reason: "Auto-hold: fraud flag detected" })
        .eq("fraud_flag", true)
        .eq("payout_hold", false)
        .select("id");
      results.fraud_holds = { held: flagged?.length || 0 };
    }

    // ── 4. TRAILING REVENUE SNAPSHOTS ──
    log("Updating trailing revenue");
    const { data: allAffiliates } = await sb.from("affiliates")
      .select("id")
      .eq("status", "active");

    let snapshotCount = 0;
    for (const aff of allAffiliates || []) {
      const now = Date.now();
      const d30 = new Date(now - 30 * 86400000).toISOString();
      const d60 = new Date(now - 60 * 86400000).toISOString();
      const d90 = new Date(now - 90 * 86400000).toISOString();

      // Get conversions in each window
      const [r30, r60, r90] = await Promise.all([
        sb.from("affiliate_conversions").select("commission_cents").eq("affiliate_id", aff.id).gte("converted_at", d30).in("status", ["approved", "paid"]),
        sb.from("affiliate_conversions").select("commission_cents").eq("affiliate_id", aff.id).gte("converted_at", d60).in("status", ["approved", "paid"]),
        sb.from("affiliate_conversions").select("commission_cents").eq("affiliate_id", aff.id).gte("converted_at", d90).in("status", ["approved", "paid"]),
      ]);

      const sum = (arr: any[] | null) => (arr || []).reduce((s: number, r: any) => s + (r.commission_cents || 0), 0);

      await sb.from("affiliates").update({
        trailing_30d_revenue_cents: sum(r30.data),
        trailing_60d_revenue_cents: sum(r60.data),
        trailing_90d_revenue_cents: sum(r90.data),
      }).eq("id", aff.id);
      snapshotCount++;
    }
    results.snapshots = { updated: snapshotCount };

    // ── 5. REFUND HOLD EXPIRY ──
    log("Processing refund hold expiry");
    const { data: released } = await sb.from("affiliate_conversions")
      .update({ status: "approved" })
      .eq("status", "pending")
      .lt("refund_hold_until", new Date().toISOString())
      .not("refund_hold_until", "is", null)
      .select("id");
    results.refund_releases = { released: released?.length || 0 };

    log("Lifecycle processing complete", results);

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[AFFILIATE-LIFECYCLE] ERROR:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
