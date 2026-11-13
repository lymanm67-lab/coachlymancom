import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { verifyPrefsKey, prefsUrl } from "../_shared/prefsToken.ts";

/**
 * Email engagement tracking edge function.
 * Handles:
 *   GET /email-track?t={tracking_id}&type=open  → 1x1 transparent pixel
 *   GET /email-track?t={tracking_id}&type=click&url={encoded_url} → redirect + log
 *   POST /email-track  → batch tracking events
 */

const TRANSPARENT_PIXEL = Uint8Array.from(atob(
  "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
), c => c.charCodeAt(0));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Allowlist of domains we will redirect tracking links to. Prevents the
// email-track endpoint from being abused as an open redirect for phishing.
const REDIRECT_ALLOWLIST = [
  "coachlyman.com",
  "www.coachlyman.com",
  "coachlymancom.lovable.app",
  "lovable.app",
];
const SAFE_FALLBACK = "https://www.coachlyman.com";

function safeRedirectTarget(raw: string | null): string {
  if (!raw) return SAFE_FALLBACK;
  let decoded: string;
  try { decoded = decodeURIComponent(raw); } catch { return SAFE_FALLBACK; }
  try {
    const u = new URL(decoded);
    if (u.protocol !== "https:" && u.protocol !== "http:") return SAFE_FALLBACK;
    const host = u.hostname.toLowerCase();
    const ok = REDIRECT_ALLOWLIST.some(
      (d) => host === d || host.endsWith(`.${d}`)
    );
    return ok ? decoded : SAFE_FALLBACK;
  } catch {
    return SAFE_FALLBACK;
  }
}

function getServiceClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const trackingId = url.searchParams.get("t");
  const type = url.searchParams.get("type") || "open";
  const redirectUrl = url.searchParams.get("url");
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const userAgent = req.headers.get("user-agent") || "";

  const sb = getServiceClient();

  try {
    if (req.method === "GET" && trackingId) {
      // Look up the send record
      const { data: send } = await sb
        .from("broadcast_sends")
        .select("id, campaign_id, contact_id, email")
        .eq("tracking_id", trackingId)
        .single();

      if (send) {
        if (type === "open") {
          // Record open
          await sb.from("email_opens").insert({
            send_id: send.id,
            campaign_id: send.campaign_id,
            contact_id: send.contact_id,
            email: send.email,
            ip_address: ip,
            user_agent: userAgent,
          });

          // Increment counters. The RPC may not exist, so fall back to a
          // direct update instead of relying on a .catch() that the query
          // builder does not implement.
          const { error: rpcErr } = await sb.rpc("increment_open_counters" as any, {
            p_send_id: send.id,
            p_campaign_id: send.campaign_id,
            p_contact_id: send.contact_id,
          });
          if (rpcErr) {
            const { data: cur } = await sb
              .from("broadcast_sends")
              .select("opens_count")
              .eq("id", send.id)
              .single();
            await sb
              .from("broadcast_sends")
              .update({ opens_count: ((cur?.opens_count as number) ?? 0) + 1 })
              .eq("id", send.id);
          }



          return new Response(TRANSPARENT_PIXEL, {
            headers: {
              "Content-Type": "image/gif",
              "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
              "Pragma": "no-cache",
              "Expires": "0",
            },
          });
        }

        if (type === "click" && redirectUrl) {
          const decodedUrl = decodeURIComponent(redirectUrl);

          // A link is trusted when it literally appears in the campaign body
          // that was sent. This supports partner/offer links (e.g. swap
          // campaigns) without turning this endpoint into an open redirect.
          let inCampaignBody = false;
          try {
            const { data: camp } = await sb
              .from("broadcast_campaigns")
              .select("html_body")
              .eq("id", send.campaign_id)
              .single();
            inCampaignBody = !!camp?.html_body && camp.html_body.includes(decodedUrl);
          } catch { /* fall back to allowlist */ }

          // Record click
          await sb.from("email_clicks").insert({
            send_id: send.id,
            campaign_id: send.campaign_id,
            contact_id: send.contact_id,
            email: send.email,
            url: decodedUrl,
            ip_address: ip,
            user_agent: userAgent,
          });

          // Increment counters
          await sb.from("broadcast_sends")
            .update({ clicks_count: ((send as any).clicks_count || 0) + 1 })
            .eq("id", send.id);

          // Update contact engagement
          await sb.from("broadcast_contacts")
            .update({
              total_clicks: ((send as any).total_clicks || 0) + 1,
              last_clicked_at: new Date().toISOString(),
            })
            .eq("id", send.contact_id);

          return new Response(null, {
            status: 302,
            headers: {
              Location: inCampaignBody ? decodedUrl : safeRedirectTarget(decodedUrl),
            },
          });
        }
      }

      // Fallback: return pixel for open, redirect for click
      if (type === "click" && redirectUrl) {
        return new Response(null, { status: 302, headers: { Location: safeRedirectTarget(redirectUrl) } });
      }
      return new Response(TRANSPARENT_PIXEL, { headers: { "Content-Type": "image/gif" } });
    }

    // POST: preference center actions
    if (req.method === "POST") {
      const body = await req.json();
      const json = (obj: unknown, status = 200) =>
        new Response(JSON.stringify(obj), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      const email = String(body.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 320) {
        return json({ error: "Invalid email" }, 400);
      }

      // Emails a fresh signed link to the address itself (for older links without a key).
      if (body.action === "send_link") {
        const bucket = `prefs-link:${email}`;
        const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
        const { count } = await sb.from("contact_rate_limits").select("id", { count: "exact", head: true })
          .eq("ip_address", bucket).gte("created_at", since);
        if ((count ?? 0) === 0) {
          await sb.from("contact_rate_limits").insert({ ip_address: bucket });
          const resendKey = Deno.env.get("RESEND_API_KEY");
          if (resendKey) {
            const link = await prefsUrl("https://www.coachlyman.com", email);
            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
              body: JSON.stringify({
                from: "Coach Lyman <info@coachlyman.com>",
                reply_to: "info@focuseddriven.com",
                to: [email],
                subject: "Your email preferences link",
                html: `<p>Use this private link to unsubscribe or change which emails you get:</p><p><a href="${link}">Manage my email preferences</a></p><p style="color:#888;font-size:12px">If you didn't ask for this, you can ignore it.</p>`,
              }),
            }).catch((e) => console.error("prefs link send failed", e));
          }
        }
        // Same answer either way, so this can't be used to probe addresses.
        return json({ success: true });
      }

      // Every change needs proof: the signed link from the email, or the signed-in owner / an admin.
      let allowed = await verifyPrefsKey(email, typeof body.k === "string" ? body.k : null);
      if (!allowed) {
        const jwt = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
        if (jwt) {
          const { data: u } = await sb.auth.getUser(jwt);
          if (u?.user) {
            if ((u.user.email ?? "").toLowerCase() === email && u.user.email_confirmed_at) allowed = true;
            else {
              const { data: isAdmin } = await sb.rpc("has_role", { _user_id: u.user.id, _role: "admin" });
              allowed = isAdmin === true;
            }
          }
        }
      }
      if (!allowed) {
        return json({ error: "link_required" }, 403);
      }
      body.email = email;

      if (body.action === "unsubscribe") {
        await sb.from("email_unsubscribes").upsert(
          { email: body.email, reason: body.reason || "user_request", source: body.source || "preference_center" },
          { onConflict: "email" }
        );
        await sb.from("broadcast_contacts")
          .update({ is_unsubscribed: true, status: "unsubscribed" })
          .eq("email", body.email);

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (body.action === "update_preferences") {
        for (const pref of body.preferences || []) {
          await sb.from("email_preferences").upsert(
            { email: body.email, category: pref.category, opted_in: pref.opted_in, updated_at: new Date().toISOString() },
            { onConflict: "email,category" }
          );
        }
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (body.action === "resubscribe") {
        await sb.from("email_unsubscribes")
          .update({ resubscribed_at: new Date().toISOString() })
          .eq("email", body.email);
        await sb.from("broadcast_contacts")
          .update({ is_unsubscribed: false, status: "active" })
          .eq("email", body.email);

        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Signup form submission
      if (body.action === "form_submit") {
        const { form_id, fields } = body;
        const { data: form } = await sb.from("email_signup_forms")
          .select("*")
          .eq("id", form_id)
          .eq("is_active", true)
          .single();

        if (!form) throw new Error("Form not found or inactive");

        // Add contact
        await sb.from("broadcast_contacts").upsert(
          {
            email: fields.email,
            name: fields.name || null,
            agency_name: fields.agency_name || null,
            source: `form_${form.name}`,
            tags: form.tags || [],
          },
          { onConflict: "email" }
        );

        // Increment submissions
        await sb.from("email_signup_forms")
          .update({ submissions_count: (form.submissions_count || 0) + 1 })
          .eq("id", form_id);

        // Auto-enroll in sequence if configured
        if (form.sequence_id) {
          const { data: contact } = await sb.from("broadcast_contacts")
            .select("id")
            .eq("email", fields.email)
            .single();

          if (contact) {
            const { data: steps } = await sb.from("broadcast_sequence_steps")
              .select("delay_hours")
              .eq("sequence_id", form.sequence_id)
              .order("step_order", { ascending: true })
              .limit(1);

            const delayHours = steps?.[0]?.delay_hours || 0;
            await sb.from("broadcast_enrollments").upsert(
              {
                contact_id: contact.id,
                sequence_id: form.sequence_id,
                current_step: 0,
                status: "active",
                next_send_at: new Date(Date.now() + delayHours * 3600000).toISOString(),
              },
              { onConflict: "contact_id,sequence_id" as any }
            );
          }
        }

        return new Response(JSON.stringify({ success: true, message: form.success_message }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[EMAIL-TRACK]", error);
    // For tracking, always return gracefully
    if (type === "open") {
      return new Response(TRANSPARENT_PIXEL, { headers: { "Content-Type": "image/gif" } });
    }
    if (type === "click" && redirectUrl) {
      return new Response(null, { status: 302, headers: { Location: safeRedirectTarget(redirectUrl) } });
    }
    return new Response(JSON.stringify({ error: String(error) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
