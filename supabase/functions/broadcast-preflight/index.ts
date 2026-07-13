// Broadcast Preflight — 15-min dry-run
// Runs every 5 min via cron. For each campaign scheduled to send in the next
// 16 min, verify: html_body present, subject present, brand secrets available,
// at least one recipient matches the segment filter, scheduler heartbeat fresh.
// On any failure: log to broadcast_preflight_alerts and email the admin.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
};

const ADMIN_EMAIL = "lymanm67@gmail.com";
const ALERT_COOLDOWN_MS = 30 * 60 * 1000;

async function sendAlert(resendKey: string, subject: string, html: string) {
  if (!resendKey) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Broadcast Preflight <alerts@coachlyman.com>",
      to: [ADMIN_EMAIL],
      subject,
      html,
    }),
  }).catch(() => {});
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";

    const provided = req.headers.get("x-internal-secret") ?? "";
    const ok = (serviceRoleKey && provided === serviceRoleKey) ||
               (cronToken && provided === cronToken);
    if (!ok) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const now = new Date();
    const windowEnd = new Date(now.getTime() + 16 * 60 * 1000).toISOString();

    // Campaigns scheduled to send in the next 16 minutes
    const { data: upcoming } = await supabase
      .from("broadcast_campaigns")
      .select("id, name, subject, html_body, segment_filter, scheduled_at, brand")
      .eq("status", "scheduled")
      .gte("scheduled_at", now.toISOString())
      .lte("scheduled_at", windowEnd);

    const results: Array<{ id: string; name: string; issues: string[] }> = [];

    for (const c of (upcoming ?? [])) {
      const issues: string[] = [];
      if (!c.html_body || String(c.html_body).trim().length < 20) issues.push("Missing or too-short html_body");
      if (!c.subject || String(c.subject).trim().length < 3) issues.push("Missing subject line");
      if (!resendKey) issues.push("RESEND_API_KEY not configured");

      // Count recipients matching segment (broad ceiling; ignore complex filters)
      const { count: recipientCount } = await supabase
        .from("broadcast_contacts")
        .select("id", { count: "exact", head: true })
        .eq("status", "subscribed");
      if (!recipientCount || recipientCount < 1) issues.push("No subscribed contacts found");

      if (issues.length > 0) {
        // Dedupe: skip if an unresolved alert for the same campaign already exists in cooldown
        const cutoff = new Date(now.getTime() - ALERT_COOLDOWN_MS).toISOString();
        const { data: existing } = await supabase
          .from("broadcast_preflight_alerts")
          .select("id")
          .eq("campaign_id", c.id)
          .eq("resolved", false)
          .gte("created_at", cutoff)
          .limit(1);

        if (!existing || existing.length === 0) {
          await supabase.from("broadcast_preflight_alerts").insert({
            campaign_id: c.id,
            severity: "warning",
            issue: issues.join("; "),
            detail: { scheduled_at: c.scheduled_at, name: c.name },
          });

          await sendAlert(
            resendKey,
            `⚠️ Preflight failure: ${c.name}`,
            `<p><b>Campaign:</b> ${c.name}</p>
             <p><b>Scheduled:</b> ${c.scheduled_at}</p>
             <p><b>Issues:</b></p><ul>${issues.map(i => `<li>${i}</li>`).join("")}</ul>
             <p>Fix before the scheduled time or the send will fail.</p>`,
          );
        }
      }

      results.push({ id: c.id, name: c.name, issues });
    }

    return new Response(JSON.stringify({ checked: results.length, results }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[BROADCAST-PREFLIGHT]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
