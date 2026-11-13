import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import Stripe from "https://esm.sh/stripe@18.5.0";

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
  const j = await res.json();
  return j.access_token;
}

async function createGoogleEvent(accessToken: string, calendarId: string, payload: any) {
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?conferenceDataVersion=1&sendUpdates=all`,
    { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` }, body: JSON.stringify(payload) }
  );
  return await res.json();
}

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey || !lovableKey) return;
  await fetch("https://connector-gateway.lovable.dev/resend/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": apiKey },
    body: JSON.stringify({ from: "Coach Lyman <bookings@coachlyman.com>", to: [to], subject, html }),
  }).catch(() => {});
}

import { safeOrigin } from "../_shared/safeOrigin.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body = await req.json();
    const { event_id, start_at, guest_name, guest_email, guest_phone, guest_timezone, custom_answers, notes, intake_answers } = body;
    const origin = safeOrigin(body.origin ?? req.headers.get("origin"));
    if (!event_id || !start_at || !guest_name || !guest_email) {
      return new Response(JSON.stringify({ error: "missing fields" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data: event } = await supabase.from("event_types").select("*, scheduling_hosts!inner(*)").eq("id", event_id).eq("active", true).maybeSingle();
    if (!event) return new Response(JSON.stringify({ error: "event not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const host = event.scheduling_hosts;
    const start = new Date(start_at);
    const end = new Date(start.getTime() + event.duration_minutes * 60000);

    // Conflict check
    const { data: existing } = await supabase.from("bookings").select("id").eq("host_id", host.id)
      .in("status", ["confirmed", "pending_payment"])
      .lt("start_at", end.toISOString()).gt("end_at", start.toISOString());
    if (existing && existing.length > 0) {
      return new Response(JSON.stringify({ error: "slot taken" }), { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const isPaid = !!event.stripe_price_id;
    const initialStatus = isPaid ? "pending_payment" : "confirmed";

    const { data: booking, error: bErr } = await supabase.from("bookings").insert({
      event_type_id: event.id, host_id: host.id,
      guest_name, guest_email, guest_phone: guest_phone || null,
      start_at: start.toISOString(), end_at: end.toISOString(),
      guest_timezone: guest_timezone || "UTC",
      status: initialStatus,
      custom_answers: custom_answers || {},
      notes: notes || null,
    }).select().single();
    if (bErr) throw new Error(bErr.message);

    // Intake answers are saved here, once, with the new booking, so nobody can rewrite another guest's answers later.
    if (intake_answers && typeof intake_answers === "object" && !Array.isArray(intake_answers)
        && Object.keys(intake_answers).length > 0 && JSON.stringify(intake_answers).length <= 20000) {
      const { error: iErr } = await supabase.from("meeting_intake_responses").insert({
        booking_id: booking.id, event_type_id: event.id, answers: intake_answers,
      });
      if (iErr) console.error("intake save failed", iErr.message);
    }

    // Stripe path
    if (isPaid) {
      const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, { apiVersion: "2025-08-27.basil" });
      const session = await stripe.checkout.sessions.create({
        mode: "payment",
        customer_email: guest_email,
        line_items: [{ price: event.stripe_price_id, quantity: 1 }],
        success_url: `${origin}/booking/${booking.cancel_token}/manage?paid=1`,
        cancel_url: `${origin}/book/${event.slug}?canceled=1`,
        metadata: { booking_id: booking.id },
      });
      await supabase.from("bookings").update({ stripe_session_id: session.id }).eq("id", booking.id);
      return new Response(JSON.stringify({ booking_id: booking.id, checkout_url: session.url, status: "pending_payment" }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Free path: create Google event + emails
    let meetUrl: string | null = null;
    let googleEventId: string | null = null;
    // Resolve booking calendar: prefer primary entry from host_google_accounts, fall back to legacy host fields
    const { data: primaryAcct } = await supabase
      .from("host_google_accounts")
      .select("refresh_token, calendar_id")
      .eq("host_id", host.id)
      .eq("is_primary", true)
      .maybeSingle();

    const bookingRefreshToken = primaryAcct?.refresh_token || host.google_refresh_token;
    const bookingCalendarId = primaryAcct?.calendar_id || host.google_calendar_id || "primary";

    if (bookingRefreshToken) {
      const accessToken = await refreshGoogleToken(bookingRefreshToken);
      if (accessToken) {
        const gEvent = await createGoogleEvent(accessToken, bookingCalendarId, {
          summary: `${event.title} with ${guest_name}`,
          description: `${event.description || ""}\n\nGuest: ${guest_name} <${guest_email}>${guest_phone ? `\nPhone: ${guest_phone}` : ""}${notes ? `\n\nNotes: ${notes}` : ""}`,
          start: { dateTime: start.toISOString() },
          end: { dateTime: end.toISOString() },
          attendees: [{ email: guest_email, displayName: guest_name }],
          conferenceData: event.location_type === "google_meet" ? { createRequest: { requestId: booking.id, conferenceSolutionKey: { type: "hangoutsMeet" } } } : undefined,
        });
        googleEventId = gEvent.id ?? null;
        meetUrl = gEvent.hangoutLink ?? gEvent.conferenceData?.entryPoints?.find((e: any) => e.entryPointType === "video")?.uri ?? null;
        if (googleEventId || meetUrl) {
          await supabase.from("bookings").update({ google_event_id: googleEventId, meet_url: meetUrl }).eq("id", booking.id);
        }
      }
    }

    // Outlook: also create event on primary Outlook calendar (or Teams meeting if location_type === 'teams')
    let outlookEventId: string | null = null;
    const { data: primaryOutlook } = await supabase
      .from("host_outlook_accounts")
      .select("refresh_token")
      .eq("host_id", host.id)
      .eq("is_primary", true)
      .maybeSingle();
    const outlookRefresh = primaryOutlook?.refresh_token || host.outlook_refresh_token;
    if (outlookRefresh) {
      const tokenRes = await fetch("https://login.microsoftonline.com/common/oauth2/v2.0/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          client_id: Deno.env.get("MICROSOFT_CLIENT_ID")!,
          client_secret: Deno.env.get("MICROSOFT_CLIENT_SECRET")!,
          refresh_token: outlookRefresh, grant_type: "refresh_token",
          scope: "offline_access User.Read Calendars.ReadWrite",
        }),
      });
      if (tokenRes.ok) {
        const { access_token } = await tokenRes.json();
        const eventBody: any = {
          subject: `${event.title} with ${guest_name}`,
          body: { contentType: "HTML", content: `<p>${event.description || ""}</p><p>Guest: ${guest_name} &lt;${guest_email}&gt;${guest_phone ? `<br/>Phone: ${guest_phone}` : ""}</p>${notes ? `<p>Notes: ${notes}</p>` : ""}` },
          start: { dateTime: start.toISOString().replace("Z", ""), timeZone: "UTC" },
          end: { dateTime: end.toISOString().replace("Z", ""), timeZone: "UTC" },
          attendees: [{ emailAddress: { address: guest_email, name: guest_name }, type: "required" }],
        };
        if (event.location_type === "teams") {
          eventBody.isOnlineMeeting = true;
          eventBody.onlineMeetingProvider = "teamsForBusiness";
        } else if (event.location_value) {
          eventBody.location = { displayName: event.location_value };
        }
        const oRes = await fetch("https://graph.microsoft.com/v1.0/me/events", {
          method: "POST",
          headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
          body: JSON.stringify(eventBody),
        });
        if (oRes.ok) {
          const oEvent = await oRes.json();
          outlookEventId = oEvent.id ?? null;
          // If Teams meeting was created and we don't have a meetUrl yet, use it
          if (!meetUrl && oEvent.onlineMeeting?.joinUrl) meetUrl = oEvent.onlineMeeting.joinUrl;
          if (outlookEventId) {
            await supabase.from("bookings").update({ outlook_event_id: outlookEventId, meet_url: meetUrl }).eq("id", booking.id);
          }
        }
      }
    }

    const startStr = start.toLocaleString("en-US", { timeZone: guest_timezone || "UTC", dateStyle: "full", timeStyle: "short" });
    const manageUrl = `${origin}/booking/${booking.cancel_token}/manage`;
    const locationLine = meetUrl ? `<p><b>Join:</b> <a href="${meetUrl}">${meetUrl}</a></p>` : event.location_type === "phone" ? `<p><b>Phone:</b> ${event.location_value || "We will call you."}</p>` : event.location_type === "in_person" ? `<p><b>Location:</b> ${event.location_value || ""}</p>` : "";

    await sendEmail(guest_email, `Confirmed: ${event.title} with ${host.display_name}`,
      `<h2>You're booked!</h2><p>${event.title} with ${host.display_name}</p><p><b>When:</b> ${startStr}</p>${locationLine}<p><a href="${manageUrl}">Reschedule or cancel</a></p>`);
    await sendEmail((await supabase.auth.admin.getUserById(host.user_id)).data.user?.email || guest_email, `New booking: ${guest_name}`,
      `<h2>New booking</h2><p>${guest_name} (${guest_email}) booked ${event.title}</p><p><b>When:</b> ${startStr}</p>${notes ? `<p><b>Notes:</b> ${notes}</p>` : ""}`);

    return new Response(JSON.stringify({ booking_id: booking.id, status: "confirmed", manage_url: manageUrl, meet_url: meetUrl }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    console.error("book error", e);
    return new Response(JSON.stringify({ error: "An internal error occurred" }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
