import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Guest {
  name: string;
  email: string;
  primary: string;
  alt1: string;
  alt2: string;
}

const GUESTS: Guest[] = [
  { name: "Plinny", email: "info@bettervoicenow.com", primary: "Thursday, August 6, 2026", alt1: "Thursday, August 27, 2026", alt2: "Thursday, September 17, 2026" },
  { name: "Keith",  email: "keith@e-quipus.org",     primary: "Thursday, August 13, 2026", alt1: "Thursday, September 3, 2026", alt2: "Thursday, September 24, 2026" },
  { name: "Jamie",  email: "jamie@pagestoplatform.com", primary: "Thursday, August 20, 2026", alt1: "Thursday, September 10, 2026", alt2: "Thursday, October 1, 2026" },
];

function buildHtml(g: Guest) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"/></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Arial,sans-serif;color:#222;">
  <table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px;">
    <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
      <tr><td style="background:hsl(225,30%,14%);padding:28px 32px;border-radius:12px 12px 0 0;text-align:center;">
        <p style="margin:0 0 4px;color:hsl(45,90%,60%);font-size:12px;font-weight:bold;letter-spacing:2px;">I WILL PODCAST</p>
        <h1 style="margin:0;color:#fff;font-size:24px;">You're Invited as a Launch Guest</h1>
      </td></tr>
      <tr><td style="background:#faf9f7;padding:32px;border:1px solid #e8e5e0;border-top:none;border-radius:0 0 12px 12px;">
        <p style="margin:0 0 16px;font-size:16px;">Hi ${g.name},</p>
        <p style="margin:0 0 16px;font-size:15px;line-height:1.6;">Congratulations again on being approved as a guest on the <strong>I WILL Podcast</strong> with Dr. Lyman Montgomery. We're locking in the launch lineup and I'd love to feature you on:</p>
        <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;background:hsl(225,30%,14%);border-radius:8px;">
          <tr><td style="padding:20px 24px;text-align:center;">
            <p style="margin:0 0 4px;color:hsl(45,90%,60%);font-size:12px;font-weight:bold;letter-spacing:1px;">PRIMARY DATE</p>
            <p style="margin:0;color:#fff;font-size:18px;font-weight:bold;">${g.primary}</p>
            <p style="margin:6px 0 0;color:#fff;font-size:14px;">7:30 to 8:15 PM ET on Riverside</p>
          </td></tr>
        </table>
        <p style="margin:0 0 8px;font-size:15px;">If that Thursday doesn't work, here are two alternates that keep your slot in the launch order:</p>
        <ul style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.7;">
          <li>${g.alt1} · 7:30 to 8:15 PM ET</li>
          <li>${g.alt2} · 7:30 to 8:15 PM ET</li>
        </ul>
        <p style="margin:0 0 12px;font-size:15px;"><strong>Format:</strong> 45-minute conversational interview. We'll distribute across YouTube, Spotify, Apple Podcasts, and the newsletter.</p>
        <p style="margin:0 0 8px;font-size:15px;"><strong>To confirm, please reply with:</strong></p>
        <ol style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.7;">
          <li>Which date works (primary or alternate)</li>
          <li>The best calendar email for the Riverside invite</li>
          <li>A current headshot and short bio</li>
        </ol>
        <p style="margin:0 0 16px;font-size:15px;">Looking forward to your story.</p>
        <p style="margin:0;font-size:15px;">Dr. Lyman Montgomery<br/><span style="color:#666;">Host, I WILL Podcast</span></p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const anonClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_ANON_KEY") ?? "");
    const { data: userData } = await anonClient.auth.getUser(token);
    if (!userData.user) throw new Error("Not authenticated");

    const serviceClient = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "", { auth: { persistSession: false } });
    const { data: roles } = await serviceClient.from("user_roles").select("role").eq("user_id", userData.user.id).eq("role", "admin");
    if (!roles || roles.length === 0) throw new Error("Unauthorized");

    const { dryRun } = await req.json().catch(() => ({ dryRun: false }));

    const results: Array<{ email: string; ok: boolean; id?: string; error?: string }> = [];

    for (const g of GUESTS) {
      if (dryRun) {
        results.push({ email: g.email, ok: true, id: "dry-run" });
        continue;
      }
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Dr. Lyman Montgomery <info@coachlyman.com>",
          to: [g.email],
          cc: ["partner@coachlyman.com"],
          reply_to: "partner@coachlyman.com",
          subject: `You're invited — I WILL Podcast taping, ${g.primary.replace("Thursday, ", "")}`,
          html: buildHtml(g),
        }),
      });
      const data = await resp.json();
      if (!resp.ok) {
        results.push({ email: g.email, ok: false, error: data?.message || `Resend ${resp.status}` });
      } else {
        results.push({ email: g.email, ok: true, id: data.id });
      }
    }

    return new Response(JSON.stringify({ success: true, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[IWILL-INVITES]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
