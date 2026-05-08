import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function refreshGoogleToken(refreshToken: string): Promise<string | null> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: Deno.env.get("GOOGLE_CLIENT_ID")!,
      client_secret: Deno.env.get("GOOGLE_CLIENT_SECRET")!,
      refresh_token: refreshToken, grant_type: "refresh_token",
    }),
  });
  if (!res.ok) return null;
  return (await res.json()).access_token;
}

async function refreshOutlookToken(refreshToken: string): Promise<string | null> {
  const clientId = Deno.env.get("MICROSOFT_CLIENT_ID");
  const clientSecret = Deno.env.get("MICROSOFT_CLIENT_SECRET");
  if (!clientId || !clientSecret) return null;
  const res = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      refresh_token: refreshToken, grant_type: "refresh_token",
      scope: "offline_access User.Read Calendars.ReadWrite",
    }),
  });
  if (!res.ok) return null;
  return (await res.json()).access_token;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { token } = await req.json();
    if (!token) return new Response(JSON.stringify({ error: "missing token" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: booking } = await supabase
      .from("bookings")
      .select("*, scheduling_hosts!inner(id, google_refresh_token, google_calendar_id, outlook_refresh_token)")
      .eq("cancel_token", token)
      .maybeSingle();
    if (!booking) return new Response(JSON.stringify({ error: "not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    if (booking.google_event_id && booking.scheduling_hosts.google_refresh_token) {
      const accessToken = await refreshGoogleToken(booking.scheduling_hosts.google_refresh_token);
      if (accessToken) {
        await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(booking.scheduling_hosts.google_calendar_id || "primary")}/events/${booking.google_event_id}?sendUpdates=all`, {
          method: "DELETE", headers: { Authorization: `Bearer ${accessToken}` },
        }).catch(() => {});
      }
    }

    if (booking.outlook_event_id) {
      // Look up primary outlook account refresh token
      const { data: primaryOutlook } = await supabase
        .from("host_outlook_accounts")
        .select("refresh_token")
        .eq("host_id", booking.scheduling_hosts.id)
        .eq("is_primary", true)
        .maybeSingle();
      const outlookRefresh = primaryOutlook?.refresh_token || booking.scheduling_hosts.outlook_refresh_token;
      if (outlookRefresh) {
        const accessToken = await refreshOutlookToken(outlookRefresh);
        if (accessToken) {
          await fetch(`https://graph.microsoft.com/v1.0/me/events/${booking.outlook_event_id}`, {
            method: "DELETE", headers: { Authorization: `Bearer ${accessToken}` },
          }).catch(() => {});
        }
      }
    }

    await supabase.from("bookings").update({ status: "canceled" }).eq("id", booking.id);
    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
