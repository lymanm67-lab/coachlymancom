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
    const serviceClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false },
    });

    const nowIso = new Date().toISOString();
    const { data: due, error } = await serviceClient
      .from("broadcast_campaigns")
      .select("id, name, scheduled_at, status")
      .eq("status", "scheduled")
      .lte("scheduled_at", nowIso)
      .limit(20);

    if (error) throw new Error(error.message);

    const results: Array<{ id: string; name: string; ok: boolean; detail?: string }> = [];

    for (const c of due ?? []) {
      // Claim atomically: only flip if still 'scheduled'
      const { data: claimed, error: claimErr } = await serviceClient
        .from("broadcast_campaigns")
        .update({ status: "sending", updated_at: nowIso })
        .eq("id", c.id)
        .eq("status", "scheduled")
        .select("id")
        .maybeSingle();

      if (claimErr || !claimed) {
        results.push({ id: c.id, name: c.name, ok: false, detail: "could not claim" });
        continue;
      }

      try {
        const resp = await fetch(`${supabaseUrl}/functions/v1/broadcast-send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-internal-secret": serviceRoleKey,
          },
          body: JSON.stringify({ action: "send_campaign", campaign_id: c.id }),
        });
        const detail = await resp.text();
        if (!resp.ok) {
          await serviceClient
            .from("broadcast_campaigns")
            .update({ status: "failed", updated_at: new Date().toISOString() })
            .eq("id", c.id);
          results.push({ id: c.id, name: c.name, ok: false, detail });
        } else {
          results.push({ id: c.id, name: c.name, ok: true });
        }
      } catch (e) {
        await serviceClient
          .from("broadcast_campaigns")
          .update({ status: "failed", updated_at: new Date().toISOString() })
          .eq("id", c.id);
        results.push({ id: c.id, name: c.name, ok: false, detail: String(e) });
      }
    }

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
