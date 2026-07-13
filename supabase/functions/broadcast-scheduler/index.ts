import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    // Cron-only: require internal secret (accept service role or dedicated cron token)
    const providedSecret = req.headers.get("x-internal-secret") ?? "";
    const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN") ?? "";
    const ok = (serviceRoleKey && providedSecret === serviceRoleKey) ||
               (cronToken && providedSecret === cronToken);
    if (!ok) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const nowIso = new Date().toISOString();
    const staleCutoff = new Date(Date.now() - 3 * 60 * 1000).toISOString(); // 3 min

    // Pick up: (a) scheduled + due, or (b) sending but stalled (updated_at old)
    const { data: dueScheduled } = await serviceClient
      .from("broadcast_campaigns")
      .select("id, name, scheduled_at, status, updated_at")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso)
      .limit(20);

    const { data: staleSending } = await serviceClient
      .from("broadcast_campaigns")
      .select("id, name, scheduled_at, status, updated_at")
      .eq("status", "sending")
      .lt("updated_at", staleCutoff)
      .limit(20);

    const due = [...(dueScheduled ?? []), ...(staleSending ?? [])];

    const results: Array<{ id: string; name: string; ok: boolean; detail?: string }> = [];

    for (const c of due) {
      // Claim: for 'scheduled' flip to 'sending'; for stale 'sending' just touch updated_at
      const { data: claimed, error: claimErr } = c.status === "scheduled"
        ? await serviceClient
            .from("broadcast_campaigns")
            .update({ status: "sending", updated_at: nowIso })
            .eq("id", c.id)
            .eq("status", "scheduled")
            .select("id")
            .maybeSingle()
        : await serviceClient
            .from("broadcast_campaigns")
            .update({ updated_at: nowIso })
            .eq("id", c.id)
            .eq("status", "sending")
            .lt("updated_at", staleCutoff)
            .select("id")
            .maybeSingle();

      if (claimErr || !claimed) {
        results.push({ id: c.id, name: c.name, ok: false, detail: "could not claim" });
        continue;
      }

      try {
        // Fire-and-forget with short client timeout — broadcast-send runs in
        // background via EdgeRuntime.waitUntil and updates status when done.
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 15000);
        const resp = await fetch(`${supabaseUrl}/functions/v1/broadcast-send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-internal-secret": serviceRoleKey,
          },
          body: JSON.stringify({ action: "send_campaign", campaign_id: c.id }),
          signal: ac.signal,
        });
        clearTimeout(t);
        const detail = await resp.text();
        results.push({ id: c.id, name: c.name, ok: resp.ok, detail: resp.ok ? "kicked" : detail });
        // Don't mark failed on non-ok — next tick will re-attempt via stall detection
      } catch (e) {
        // Connection aborted / timed out — background task is still running.
        // Do NOT flip to failed; next tick's stall detector will resume if needed.
        results.push({ id: c.id, name: c.name, ok: true, detail: `kicked (client timeout: ${String(e)})` });
      }
    }

    // Heartbeat: record that the scheduler ran successfully
    await serviceClient.from("scheduler_heartbeat").upsert({
      name: "broadcast-scheduler",
      last_run_at: nowIso,
      updated_at: nowIso,
      details: { processed: results.length },
    });

    return new Response(
      JSON.stringify({ checked_at: nowIso, processed: results.length, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("broadcast-scheduler error", e);
    return new Response(JSON.stringify({ error: "An internal error occurred" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
