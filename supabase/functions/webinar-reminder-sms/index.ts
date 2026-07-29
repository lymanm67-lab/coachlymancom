import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAuth } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Cron (internal secret) or admin session only — this blasts SMS to every registrant
  const auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!auth.ok) {
    return new Response(JSON.stringify({ error: auth.error }), {
      status: auth.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const { template } = await req.json().catch(() => ({ template: "1h" }));

    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const fromNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

    if (!accountSid || !authToken || !fromNumber) {
      throw new Error("Twilio credentials not configured");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Fetch all webinar registrants with phone numbers
    const { data: registrants, error } = await supabase
      .from("webinar_registrations")
      .select("first_name, phone")
      .neq("phone", "");

    if (error) throw error;
    if (!registrants || registrants.length === 0) {
      console.log("[REMINDER] No registrants with phone numbers found");
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[REMINDER] Sending 1-hour reminders to ${registrants.length} registrants`);

    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const credentials = btoa(`${accountSid}:${authToken}`);

    let sent = 0;
    let failed = 0;

    for (const reg of registrants) {
      const cleanPhone = reg.phone.replace(/[^\d+]/g, "");
      if (cleanPhone.length < 10) {
        console.warn(`[REMINDER] Skipping invalid phone for ${reg.first_name}`);
        failed++;
        continue;
      }

      const formattedPhone = cleanPhone.startsWith("+") ? cleanPhone : `+1${cleanPhone}`;
      const body = template === "24h"
        ? `Hey ${reg.first_name}, reminder: Dr. Lyman's $1M Agency Blueprint training is TOMORROW at 11AM ET. Don't miss the framework that's helped agencies go from citations to $1M+. Zoom: https://us06web.zoom.us/j/86789439228`
        : `${reg.first_name}, we're going LIVE in 1 hour! 🔴 Join Dr. Lyman's $1M Agency Blueprint training now: https://us06web.zoom.us/j/86789439228 — Don't miss this!`;

      try {
        const res = await fetch(twilioUrl, {
          method: "POST",
          headers: {
            Authorization: `Basic ${credentials}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({
            To: formattedPhone,
            From: fromNumber,
            Body: body,
          }),
        });

        if (res.ok) {
          sent++;
          console.log(`[REMINDER] ✓ Sent to ${formattedPhone}`);
        } else {
          const errText = await res.text();
          console.error(`[REMINDER] ✗ Failed for ${formattedPhone}: ${errText}`);
          failed++;
        }
      } catch (smsErr) {
        console.error(`[REMINDER] ✗ Error for ${formattedPhone}:`, smsErr);
        failed++;
      }
    }

    console.log(`[REMINDER] Complete: ${sent} sent, ${failed} failed`);

    return new Response(JSON.stringify({ sent, failed, total: registrants.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[REMINDER] Fatal:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
