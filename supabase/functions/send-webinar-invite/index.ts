import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { escapeHtml, plainLine } from "../_shared/escapeHtml.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const REGISTRATION_URL = "https://coachlymancom.lovable.app/webinar";

function buildInviteHtml(name: string) {
  const displayName = escapeHtml(plainLine(name) || "there");
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- HEADER -->
        <tr><td style="background:hsl(225,30%,14%);padding:32px 40px;border-radius:12px 12px 0 0;text-align:center;">
          <p style="margin:0 0 4px;color:hsl(30,80%,55%);font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">FREE LIVE TRAINING</p>
          <h1 style="margin:0;color:#ffffff;font-size:26px;line-height:1.3;font-family:Georgia,serif;">How Smart DODD Agency Owners Pass State Reviews With Minimal Citations</h1>
          <p style="margin:12px 0 0;color:hsl(30,80%,55%);font-size:16px;font-weight:bold;">While Building a $1M+ Sustainable Agency</p>
        </td></tr>

        <!-- BODY -->
        <tr><td style="background:#faf9f7;padding:40px;border:1px solid #e8e5e0;border-top:none;">
          <h2 style="margin:0 0 16px;color:hsl(30,15%,15%);font-size:20px;">Hello ${displayName},</h2>

          <p style="margin:0 0 20px;color:hsl(30,10%,35%);font-size:16px;line-height:1.7;">
            I'm Dr. Marcus Lyman, and I'm inviting you to a <strong>free 90-minute live training</strong> designed specifically for DODD agency owners who are tired of living in fear of state reviews.
          </p>

          <p style="margin:0 0 20px;color:hsl(30,10%,35%);font-size:16px;line-height:1.7;">
            If citations, compliance chaos, or revenue plateaus are keeping you up at night — this training will show you the exact framework my clients use to go from <strong>survival mode to $1M+</strong>.
          </p>

          <!-- WHAT YOU'LL LEARN -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:hsl(225,30%,14%);border-radius:8px;">
            <tr><td style="padding:24px;">
              <p style="margin:0 0 16px;color:hsl(30,80%,55%);font-size:14px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">In This Training You'll Discover:</p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="padding:6px 0;color:#ffffff;font-size:15px;line-height:1.5;">✅ The 5-Point Compliance Framework that eliminates costly citations</td></tr>
                <tr><td style="padding:6px 0;color:#ffffff;font-size:15px;line-height:1.5;">✅ How to build systems that keep you review-ready 365 days a year</td></tr>
                <tr><td style="padding:6px 0;color:#ffffff;font-size:15px;line-height:1.5;">✅ The revenue model that took agencies from $380K to $1.2M in 18 months</td></tr>
                <tr><td style="padding:6px 0;color:#ffffff;font-size:15px;line-height:1.5;">✅ Why 73% of agencies fail reviews — and how to be in the top 27%</td></tr>
              </table>
            </td></tr>
          </table>

          <!-- EVENT DETAILS -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:#f0ede8;border-radius:8px;">
            <tr><td style="padding:20px 24px;">
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:15px;"><strong>📅 Date:</strong> March 31, 2026 at 11:00 AM ET</p>
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:15px;"><strong>⏱ Duration:</strong> 90 Minutes (Live on Zoom)</p>
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:15px;"><strong>💰 Cost:</strong> FREE</p>
              <p style="margin:0;color:hsl(30,10%,35%);font-size:15px;"><strong>🎁 Bonus:</strong> Free Compliance Self-Audit Checklist for all attendees</p>
            </td></tr>
          </table>

          <!-- CTA BUTTON -->
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center" style="padding:16px 0;">
              <a href="${REGISTRATION_URL}"
                 style="display:inline-block;background:hsl(30,80%,55%);color:#ffffff;padding:18px 48px;border-radius:8px;font-size:18px;font-weight:bold;text-decoration:none;font-family:Georgia,serif;">
                Reserve My Seat Now →
              </a>
            </td></tr>
            <tr><td align="center">
              <p style="margin:4px 0 0;color:hsl(30,10%,55%);font-size:13px;">Seats are limited — only 100 spots available</p>
            </td></tr>
          </table>

          <!-- SOCIAL PROOF -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:32px 0 0;border-top:1px solid #e8e5e0;">
            <tr><td style="padding:24px 0 0;">
              <p style="margin:0 0 12px;color:hsl(30,10%,35%);font-size:14px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;">What Past Attendees Say:</p>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0ede8;border-radius:8px;margin-bottom:12px;">
                <tr><td style="padding:16px 20px;border-left:4px solid hsl(30,80%,55%);">
                  <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:15px;line-height:1.5;font-style:italic;">"We went from 3-4 citations every review to zero citations in 6 months. Revenue went from $380K to $1.2M."</p>
                  <p style="margin:0;color:hsl(30,10%,55%);font-size:13px;font-weight:bold;">— M. & T. W., Columbus, OH</p>
                </td></tr>
              </table>
              <table width="100%" cellpadding="0" cellspacing="0" style="background:#f0ede8;border-radius:8px;">
                <tr><td style="padding:16px 20px;border-left:4px solid hsl(30,80%,55%);">
                  <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:15px;line-height:1.5;font-style:italic;">"I scaled from 1 to 3 locations in 14 months. Dr. Lyman gave me a system that runs on autopilot."</p>
                  <p style="margin:0;color:hsl(30,10%,55%);font-size:13px;font-weight:bold;">— A. J., Dayton, OH</p>
                </td></tr>
              </table>
            </td></tr>
          </table>

          <!-- SECOND CTA -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:32px 0 0;">
            <tr><td align="center">
              <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
                Don't let another review season catch you off guard.<br/>
                <strong>Register now and take control of your agency's future.</strong>
              </p>
              <a href="${REGISTRATION_URL}"
                 style="display:inline-block;background:hsl(225,30%,14%);color:#ffffff;padding:14px 40px;border-radius:8px;font-size:16px;font-weight:bold;text-decoration:none;font-family:Georgia,serif;">
                Save My Spot →
              </a>
            </td></tr>
          </table>
        </td></tr>

        <!-- FOOTER -->
        <tr><td style="padding:24px 40px;text-align:center;border:1px solid #e8e5e0;border-top:none;border-radius:0 0 12px 12px;background:#f5f3f0;">
          <p style="margin:0 0 8px;color:hsl(30,10%,55%);font-size:13px;">
            © ${new Date().getFullYear()} Coach Lyman Leadership Network
          </p>
          <p style="margin:0;color:hsl(30,10%,55%);font-size:12px;">
            <a href="https://coachlyman.com" style="color:hsl(30,80%,45%);text-decoration:none;">coachlyman.com</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const { email, name, test } = await req.json();

    // Every send, including tests, needs an admin.
    {
      const authHeader = req.headers.get("Authorization") ?? "";
      const token = authHeader.replace("Bearer ", "");
      const anonClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? ""
      );
      const { data: userData } = await anonClient.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const serviceClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
        { auth: { persistSession: false } }
      );
      const { data: roles } = await serviceClient
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin");
      if (!roles || roles.length === 0) throw new Error("Unauthorized");
    }

    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const html = buildInviteHtml(name || "");

    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Dr. Marcus Lyman <info@coachlyman.com>",
        reply_to: "info@focuseddriven.com",
        to: Array.isArray(email) ? email : [email],
        subject: "You're Invited: Free DODD Compliance Training That's Helping Agencies Hit $1M+",
        html,
      }),
    });

    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.message || `Resend error ${resp.status}`);

    return new Response(JSON.stringify({ success: true, resend_id: data.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[WEBINAR-INVITE]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
