import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const GATEWAY_URL = "https://connector-gateway.lovable.dev/resend";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const supa = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: authHeader } } });
    const { data: claims } = await supa.auth.getClaims(authHeader.replace("Bearer ", ""));
    if (!claims?.claims) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: role } = await supa.from("user_roles").select("role").eq("user_id", claims.claims.sub).eq("role", "admin").maybeSingle();
    if (!role) return new Response(JSON.stringify({ error: "Admin only" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const { guest_name, guest_email, riverside_studio_url, scheduled_at } = await req.json();
    if (!guest_email || !riverside_studio_url) {
      return new Response(JSON.stringify({ error: "guest_email and riverside_studio_url required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!LOVABLE_API_KEY || !RESEND_API_KEY) {
      return new Response(JSON.stringify({ error: "Resend not configured" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const when = scheduled_at ? new Date(scheduled_at).toLocaleString("en-US", { dateStyle: "full", timeStyle: "short" }) : "to be confirmed";

    const html = `
      <div style="font-family: -apple-system, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
        <div style="background: #0a1733; padding: 30px; text-align: center;">
          <h1 style="color: #fbbf24; margin: 0; font-size: 24px;">You're on the show.</h1>
          <p style="color: #ffffff; margin: 8px 0 0; font-size: 14px;">From I Can't to I Will Podcast</p>
        </div>
        <div style="padding: 30px; color: #111827;">
          <p>Hi ${guest_name || "there"},</p>
          <p>Excited to have you on. Here is everything you need.</p>
          <div style="background: #f9fafb; border-left: 4px solid #fbbf24; padding: 16px; margin: 20px 0; border-radius: 4px;">
            <p style="margin: 0 0 8px;"><strong>Recording session:</strong> ${when}</p>
            <p style="margin: 0;"><strong>Studio link:</strong> <a href="${riverside_studio_url}" style="color: #0a1733;">${riverside_studio_url}</a></p>
          </div>
          <h3>Tech checklist</h3>
          <ul>
            <li>Use Chrome or Edge on a desktop (Riverside works best there).</li>
            <li>Wired headphones to avoid echo.</li>
            <li>Quiet room with soft surfaces.</li>
            <li>Window light in front of you, not behind.</li>
            <li>Join 5 minutes early for a quick audio check.</li>
          </ul>
          <h3>What to bring</h3>
          <ul>
            <li>Your real story. The shift from "I can't" to "I will."</li>
            <li>One tactical takeaway listeners can apply this week.</li>
            <li>The website / offer / link you want us to share.</li>
          </ul>
          <p>If anything changes, just reply to this email.</p>
          <p>Looking forward,<br/>Dr. Lyman A. Montgomery<br/>Focused Driven Coaching</p>
        </div>
        <div style="background: #f3f4f6; padding: 16px; text-align: center; color: #6b7280; font-size: 12px;">
          coachlyman.com
        </div>
      </div>
    `;

    const res = await fetch(`${GATEWAY_URL}/emails`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "X-Connection-Api-Key": RESEND_API_KEY,
      },
      body: JSON.stringify({
        from: "Coach Lyman <hello@coachlyman.com>",
        to: [guest_email],
        subject: "You're on the show — From I Can't to I Will Podcast",
        html,
      }),
    });
    const result = await res.json();
    if (!res.ok) {
      return new Response(JSON.stringify({ error: result?.message || "Send failed", detail: result }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    return new Response(JSON.stringify({ success: true, id: result.id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
