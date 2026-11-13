import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { escapeHtml, plainLine } from "../_shared/escapeHtml.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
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

    const { first_name, last_name, email, agency_name, phone } = await req.json();
    if (!email || !first_name) {
      return new Response(JSON.stringify({ error: "Email and first name are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const plainName = plainLine(`${first_name} ${last_name || ""}`);
    const displayName = escapeHtml(plainName);
    const safeAgency = escapeHtml(plainLine(agency_name));
    const safeEmail = escapeHtml(plainLine(email, 254));

    // Send confirmation to registrant
    const registrantEmail = fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Coach Lyman <info@coachlyman.com>",
        reply_to: "info@focuseddriven.com",
        to: [email],
        subject: "You're In: By Invitation Only — The $1M Agency Blueprint That Turns State Reviews Into a Competitive Advantage",
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td style="background:hsl(225,30%,14%);padding:32px 40px;border-radius:12px 12px 0 0;text-align:center;">
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-family:Georgia,serif;">You're Registered!</h1>
          <p style="margin:8px 0 0;color:hsl(30,80%,55%);font-size:14px;font-weight:bold;">DODD Agency Compliance Training</p>
        </td></tr>
        <tr><td style="background:#faf9f7;padding:40px;border:1px solid #e8e5e0;border-top:none;">
          <h2 style="margin:0 0 16px;color:hsl(30,15%,15%);font-size:20px;">Hello ${displayName},</h2>
          <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
            Thank you for registering for <strong>"By Invitation Only: The $1M Agency Blueprint That Turns State Reviews Into a Competitive Advantage."</strong>
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:#f0ede8;border-radius:8px;">
            <tr><td style="padding:20px 24px;">
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:14px;"><strong>📅 Format:</strong> Live Online Training</p>
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:14px;"><strong>⏱ Duration:</strong> 90 Minutes</p>
              <p style="margin:0;color:hsl(30,10%,35%);font-size:14px;"><strong>📋 Includes:</strong> Live FocusOS Compliance Framework Walkthrough</p>
            </td></tr>
          </table>
          <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
            We'll follow up with the exact date and time shortly. In the meantime, here's your access link:
          </p>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center" style="padding:8px 0;">
              <a href="https://us06web.zoom.us/j/86789439228?pwd=roplQq90jjh5fx18zehambBdGK9fl3.1"
                 style="display:inline-block;background:hsl(30,80%,55%);color:#ffffff;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:bold;text-decoration:none;">
                Join the Live Training on Zoom →
              </a>
            </td></tr>
          </table>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:#f0ede8;border-radius:8px;">
            <tr><td style="padding:20px 24px;">
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:14px;"><strong>📅 Date:</strong> March 31, 2026 at 11:00 AM ET</p>
              <p style="margin:0 0 8px;color:hsl(30,10%,35%);font-size:14px;"><strong>⏱ Duration:</strong> 90 Minutes</p>
              <p style="margin:0;color:hsl(30,10%,35%);font-size:14px;"><strong>📋 Includes:</strong> Live FocusOS Compliance Framework Walkthrough</p>
            </td></tr>
          </table>
          <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">Here's what to expect:</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
            <tr><td style="padding:6px 0;color:hsl(30,10%,35%);font-size:15px;">✅ How high-performing agencies stay review-ready year round</td></tr>
            <tr><td style="padding:6px 0;color:hsl(30,10%,35%);font-size:15px;">✅ The compliance system that reduces costly citations</td></tr>
            <tr><td style="padding:6px 0;color:hsl(30,10%,35%);font-size:15px;">✅ How to move from survival mode to sustainable growth</td></tr>
          </table>
          <p style="margin:0 0 24px;color:hsl(30,10%,35%);font-size:16px;line-height:1.6;">
            If you'd like to speak with Dr. Lyman before the training, you can book a free clarity call:
          </p>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td align="center" style="padding:8px 0;">
              <a href="https://calendly.com/coachlyman"
                 style="display:inline-block;background:hsl(225,30%,14%);color:#ffffff;padding:14px 32px;border-radius:8px;font-size:16px;font-weight:bold;text-decoration:none;">
                Book a Clarity Call →
              </a>
            </td></tr>
          </table>
        </td></tr>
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

    // Send notification to Dr. Lyman
    const adminEmail = fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Coach Lyman System <info@coachlyman.com>",
        to: ["info@focuseddriven.com"],
        subject: `New Webinar Registration: ${plainName} — ${plainLine(agency_name)}`,
        html: `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:Georgia,'Times New Roman',serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
        <tr><td style="background:hsl(225,30%,14%);padding:24px 40px;border-radius:12px 12px 0 0;">
          <h1 style="margin:0;color:#ffffff;font-size:20px;font-family:Georgia,serif;">🔔 New Webinar Registration</h1>
        </td></tr>
        <tr><td style="background:#faf9f7;padding:32px 40px;border:1px solid #e8e5e0;border-top:none;border-radius:0 0 12px 12px;">
          <p style="margin:0 0 16px;color:hsl(30,10%,35%);font-size:16px;"><strong>${displayName}</strong> just registered for the DODD Compliance Training.</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="padding:6px 0;color:hsl(30,10%,35%);font-size:14px;"><strong>Agency:</strong> ${safeAgency}</td></tr>
            <tr><td style="padding:6px 0;color:hsl(30,10%,35%);font-size:14px;"><strong>Email:</strong> ${safeEmail}</td></tr>
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
      }),
    });

    const [regRes, adminRes] = await Promise.all([registrantEmail, adminEmail]);

    if (!regRes.ok) {
      const err = await regRes.text();
      console.error("Registrant email error:", err);
    }
    if (!adminRes.ok) {
      const err = await adminRes.text();
      console.error("Admin email error:", err);
    }

    // Send SMS confirmation to registrant (if phone provided)
    if (phone) {
      try {
        const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
        const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
        const fromNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

        if (accountSid && authToken && fromNumber) {
          const cleanPhone = phone.replace(/[^\d+]/g, "");
          const formattedPhone = cleanPhone.startsWith("+") ? cleanPhone : `+1${cleanPhone}`;

          const smsBody = `Hi ${plainLine(first_name, 40)}! 🎯 You're registered for Dr. Lyman's exclusive $1M Agency Blueprint training on March 31 at 11AM ET. Save the Zoom link: https://us06web.zoom.us/j/86789439228 — See you there! - Coach Lyman`;

          const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
          const credentials = btoa(`${accountSid}:${authToken}`);

          const smsRes = await fetch(twilioUrl, {
            method: "POST",
            headers: {
              Authorization: `Basic ${credentials}`,
              "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
              To: formattedPhone,
              From: fromNumber,
              Body: smsBody,
            }),
          });

          if (!smsRes.ok) {
            const smsErr = await smsRes.text();
            console.error("[SMS] Twilio error:", smsErr);
          } else {
            console.log("[SMS] Confirmation sent");
          }
        } else {
          console.warn("[SMS] Twilio credentials not configured, skipping SMS");
        }
      } catch (smsErr) {
        console.error("[SMS] Failed to send confirmation:", smsErr);
      }
    }

    // Auto-enroll registrant into broadcast drip sequence
    try {
      const serviceClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
        { auth: { persistSession: false } }
      );

      // Upsert as broadcast contact
      const { data: existing } = await serviceClient
        .from("broadcast_contacts")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      let contactId: string;
      if (existing) {
        contactId = existing.id;
      } else {
        const { data: newContact, error: cErr } = await serviceClient
          .from("broadcast_contacts")
          .insert({
            email,
            name: displayName,
            agency_name: agency_name || null,
            source: "webinar_registration",
            tags: ["webinar", "dodd"],
          })
          .select("id")
          .single();
        if (cErr || !newContact) throw cErr;
        contactId = newContact.id;
      }

      // Find active webinar follow-up sequence
      const { data: seq } = await serviceClient
        .from("broadcast_sequences")
        .select("id")
        .eq("trigger_type", "webinar_registration")
        .eq("is_active", true)
        .limit(1)
        .maybeSingle();

      if (seq) {
        const { data: existingEnroll } = await serviceClient
          .from("broadcast_enrollments")
          .select("id")
          .eq("contact_id", contactId)
          .eq("sequence_id", seq.id)
          .maybeSingle();

        if (!existingEnroll) {
          await serviceClient.from("broadcast_enrollments").insert({
            contact_id: contactId,
            sequence_id: seq.id,
            current_step: 0,
            status: "active",
            next_send_at: new Date().toISOString(),
          });
          console.log(`[ENROLL] Registrant enrolled in sequence ${seq.id}`);
        }
      }
    } catch (enrollErr) {
      console.error("[ENROLL] Auto-enroll failed:", enrollErr);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webinar email error:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
