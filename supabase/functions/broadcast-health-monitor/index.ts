// Broadcast Health Monitor
// Runs every 5 minutes. Detects two failure modes and emails the admin:
//   1. Scheduler heartbeat older than 5 minutes (cron/auth broken)
//   2. Any campaign with status='scheduled' whose scheduled_at is > 5 min in the past
// Idempotent: uses scheduler_heartbeat rows keyed by alert name to avoid spam.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ADMIN_EMAIL = "lymanm67@gmail.com";
const ALERT_COOLDOWN_MS = 30 * 60 * 1000; // 30 min between duplicate alerts

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";

    // Auth: service role or cron token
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
    const issues: Array<{ kind: string; message: string }> = [];

    // 1. Heartbeat check
    const { data: hb } = await supabase
      .from("scheduler_heartbeat")
      .select("last_run_at")
      .eq("name", "broadcast-scheduler")
      .maybeSingle();
    const lastRun = hb?.last_run_at ? new Date(hb.last_run_at) : null;
    const ageMin = lastRun ? (now.getTime() - lastRun.getTime()) / 60000 : Infinity;
    if (!lastRun || ageMin > 5) {
      issues.push({
        kind: "scheduler_down",
        message: lastRun
          ? `Broadcast scheduler last ran ${ageMin.toFixed(1)} minutes ago (threshold: 5 min).`
          : "Broadcast scheduler has never recorded a heartbeat.",
      });
    }

    // 2. Overdue scheduled campaigns
    const overdueCutoff = new Date(now.getTime() - 5 * 60 * 1000).toISOString();
    const { data: overdue } = await supabase
      .from("broadcast_campaigns")
      .select("id, name, scheduled_at")
      .eq("status", "scheduled")
      .lt("scheduled_at", overdueCutoff);
    if (overdue && overdue.length > 0) {
      issues.push({
        kind: "campaigns_overdue",
        message: `${overdue.length} campaign(s) overdue: ${overdue.map(c => `${c.name} (due ${c.scheduled_at})`).join("; ")}`,
      });
    }

    // 3. Alert (with cooldown)
    let alertsSent = 0;
    for (const issue of issues) {
      const alertKey = `alert:${issue.kind}`;
      const { data: prev } = await supabase
        .from("scheduler_heartbeat")
        .select("last_run_at")
        .eq("name", alertKey)
        .maybeSingle();
      const prevAt = prev?.last_run_at ? new Date(prev.last_run_at).getTime() : 0;
      if (now.getTime() - prevAt < ALERT_COOLDOWN_MS) continue;

      if (resendKey) {
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${resendKey}`,
            },
            body: JSON.stringify({
              from: "Broadcast Monitor <alerts@coachlyman.com>",
              to: [ADMIN_EMAIL],
              subject: `[ALERT] Broadcast system: ${issue.kind}`,
              html: `<h2>Broadcast health alert</h2>
                     <p><strong>Issue:</strong> ${issue.kind}</p>
                     <p>${issue.message}</p>
                     <p>Check <a href="https://coachlyman.com/admin/broadcasts">/admin/broadcasts</a> → System Health card.</p>
                     <p style="color:#666;font-size:12px">Sent by broadcast-health-monitor. Cooldown: 30 min.</p>`,
            }),
          });
          alertsSent++;
        } catch (e) {
          console.error("alert email failed", e);
        }
      }

      await supabase.from("scheduler_heartbeat").upsert({
        name: alertKey,
        last_run_at: now.toISOString(),
        updated_at: now.toISOString(),
        details: { message: issue.message },
      });
    }

    // Record our own heartbeat
    await supabase.from("scheduler_heartbeat").upsert({
      name: "broadcast-health-monitor",
      last_run_at: now.toISOString(),
      updated_at: now.toISOString(),
      details: { issues: issues.length, alerts_sent: alertsSent },
    });

    return new Response(
      JSON.stringify({ ok: true, issues, alerts_sent: alertsSent }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("broadcast-health-monitor error", e);
    return new Response(JSON.stringify({ error: "internal error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
