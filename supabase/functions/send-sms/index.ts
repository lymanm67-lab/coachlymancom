import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function sendTwilioSms(to: string, body: string): Promise<{ sid: string }> {
  const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
  const fromNumber = Deno.env.get("TWILIO_PHONE_NUMBER");

  if (!accountSid || !authToken || !fromNumber) {
    throw new Error("Twilio credentials not configured");
  }

  // Normalize phone number
  const cleanTo = to.replace(/[^\d+]/g, "");
  const formattedTo = cleanTo.startsWith("+") ? cleanTo : `+1${cleanTo}`;

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  const credentials = btoa(`${accountSid}:${authToken}`);

  const resp = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      To: formattedTo,
      From: fromNumber,
      Body: body,
    }),
  });

  const data = await resp.json();
  if (!resp.ok) {
    throw new Error(data?.message || `Twilio error: ${resp.status}`);
  }

  return { sid: data.sid };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { action, phone, name, message, test } = await req.json();

    // Auth check: every send, including tests, needs an admin.
    if (true) {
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

    const displayName = name || "there";

    // Pre-built message templates
    const templates: Record<string, string> = {
      webinar_confirmation: `Hi ${displayName}! 🎯 You're registered for Dr. Lyman's DODD Compliance Training on March 31 at 11AM ET. Save the Zoom link: https://us06web.zoom.us/j/86789439228 — See you there!`,
      webinar_reminder_24h: `Hey ${displayName}, reminder: Dr. Lyman's DODD Compliance Training is TOMORROW at 11AM ET. Don't miss the framework that's helped agencies go from citations to $1M+. Zoom: https://us06web.zoom.us/j/86789439228`,
      webinar_reminder_1h: `${displayName}, we're going LIVE in 1 hour! 🔴 Join Dr. Lyman's DODD Compliance Training now: https://us06web.zoom.us/j/86789439228`,
      webinar_replay: `Hi ${displayName}, the replay of Dr. Lyman's DODD training is ready! Watch before it expires: https://coachlyman.com/training — Reply BOOK to schedule a free strategy call.`,
      event_reminder: `Hi ${displayName}, just a reminder about your upcoming event with Coach Lyman. Check your email for details or visit https://coachlyman.com/events`,
    };

    if (!phone) {
      return new Response(JSON.stringify({ error: "Phone number is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Use template or custom message
    const smsBody = action && templates[action]
      ? templates[action]
      : message || templates.webinar_confirmation;

    const result = await sendTwilioSms(phone, smsBody);

    return new Response(JSON.stringify({ success: true, sid: result.sid }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[SEND-SMS]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
