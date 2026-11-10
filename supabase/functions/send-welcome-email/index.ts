import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is not configured");
    }

    const { email, name } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: "Email is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const displayName = name || email.split("@")[0];

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Coach Lyman <info@coachlyman.com>",
        reply_to: "info@focuseddriven.com",
        to: [email],
        subject: "Welcome to the Coach Lyman Leadership Network!",
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <!-- Header -->
        <tr><td style="background:hsl(30,80%,55%);padding:32px 40px;border-radius:12px 12px 0 0;text-align:center;">
          <h1 style="margin:0;color:#ffffff;font-size:28px;font-family:Georgia,serif;">Coach Lyman</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">Leadership Network</p>
        </td></tr>
        <!-- Body -->
        <tr><td style="background:#faf9f7;padding:40px;border:1px solid #e8e5e0;border-top:none;">
          <h2 style="margin:0 0 16px;color:hsl(30,15%,15%);font-size:22px;">Welcome, ${displayName}!</h2>
          <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
            We're excited to have you join the Coach Lyman Leadership Network — a community built for leaders who want to grow with purpose, clarity, and faith.
          </p>
          <p style="margin:0 0 24px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
            Here's what you can do right away:
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
            <tr><td style="padding:8px 0;color:hsl(30,10%,35%);font-size:15px;">✅ Complete your <strong>member profile</strong></td></tr>
            <tr><td style="padding:8px 0;color:hsl(30,10%,35%);font-size:15px;">📚 Explore <strong>free courses</strong> in the Learning Center</td></tr>
            <tr><td style="padding:8px 0;color:hsl(30,10%,35%);font-size:15px;">👥 Join a <strong>community group</strong> that fits your journey</td></tr>
            <tr><td style="padding:8px 0;color:hsl(30,10%,35%);font-size:15px;">🎯 Set your <strong>weekly goals</strong> with the Focus Planner</td></tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center" style="padding:8px 0;">
              <a href="https://coachlyman.com/network"
                 style="display:inline-block;background:hsl(30,80%,55%);color:#ffffff;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:bold;text-decoration:none;">
                Get Started →
              </a>
            </td></tr>
          </table>
        </td></tr>
        <!-- Footer -->
        <tr><td style="padding:24px 40px;text-align:center;border:1px solid #e8e5e0;border-top:none;border-radius:0 0 12px 12px;background:#f5f3f0;">
          <p style="margin:0;color:hsl(30,10%,55%);font-size:13px;">
            © ${new Date().getFullYear()} Coach Lyman Leadership Network<br/>
            <a href="https://coachlyman.com" style="color:hsl(30,80%,45%);text-decoration:none;">coachlyman.com</a>
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
      }),
    });

    if (!res.ok) {
      const err = await res.text();
      console.error("Resend error:", err);
      throw new Error(`Resend API error: ${res.status}`);
    }

    const data = await res.json();
    return new Response(JSON.stringify({ success: true, id: data.id }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Welcome email error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
