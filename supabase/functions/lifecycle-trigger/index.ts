import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const supabase = createClient(supabaseUrl, serviceKey);

    // AuthN/AuthZ: internal secret for cron, or admin JWT
    const providedSecret = req.headers.get("x-internal-secret") ?? "";
    const isInternal = serviceKey.length > 0 && providedSecret === serviceKey;
    if (!isInternal) {
      const authHeader = req.headers.get("Authorization") ?? "";
      const token = authHeader.replace("Bearer ", "");
      if (!token) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY") ?? "");
      const { data: userData } = await anonClient.auth.getUser(token);
      if (!userData.user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const { data: roles } = await supabase.from("user_roles").select("role")
        .eq("user_id", userData.user.id).eq("role", "admin");
      if (!roles || roles.length === 0) {
        return new Response(JSON.stringify({ error: "Forbidden" }), {
          status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (!resendKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { trigger_event, email, name, agency_name, metadata } = await req.json();

    if (!trigger_event || !email) {
      return new Response(JSON.stringify({ error: "trigger_event and email required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find active campaigns matching this trigger
    const { data: campaigns } = await supabase
      .from("lifecycle_campaigns")
      .select("*")
      .eq("trigger_event", trigger_event)
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    if (!campaigns?.length) {
      return new Response(JSON.stringify({ processed: 0, message: "No active campaigns for this trigger" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let sent = 0;

    for (const campaign of campaigns) {
      // Check if already sent to this email for this campaign
      const { data: existing } = await supabase
        .from("lifecycle_sends")
        .select("id")
        .eq("campaign_id", campaign.id)
        .eq("email", email)
        .limit(1);

      if (existing && existing.length > 0) continue;

      // Apply delay if configured
      if (campaign.delay_hours > 0) {
        // Log as pending - a cron job would process delayed sends
        await supabase.from("lifecycle_sends").insert({
          campaign_id: campaign.id,
          email,
          status: "pending",
        });
        continue;
      }

      // Personalize HTML
      let html = campaign.html_body;
      html = html.replace(/\{\{name\}\}/g, name || "there");
      html = html.replace(/\{\{email\}\}/g, email);
      html = html.replace(/\{\{agency\}\}/g, agency_name || "your agency");

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "Dr. Lyman Montgomery <hello@coachlyman.com>",
            to: [email],
            subject: campaign.subject.replace(/\{\{name\}\}/g, name || "there"),
            html,
          }),
        });

        await supabase.from("lifecycle_sends").insert({
          campaign_id: campaign.id,
          email,
          status: res.ok ? "sent" : "failed",
          sent_at: res.ok ? new Date().toISOString() : null,
          error_message: res.ok ? null : `HTTP ${res.status}`,
        });

        if (res.ok) sent++;
      } catch (e) {
        await supabase.from("lifecycle_sends").insert({
          campaign_id: campaign.id,
          email,
          status: "failed",
          error_message: e.message,
        });
      }

      await new Promise((r) => setTimeout(r, 200));
    }

    // Also compute lead score for this email
    await supabase.rpc("compute_lead_score", { p_email: email });

    return new Response(JSON.stringify({ processed: sent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
