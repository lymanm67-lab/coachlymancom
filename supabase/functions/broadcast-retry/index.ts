// Broadcast Retry Queue
// Runs every 5 min via cron. Finds broadcast_sends rows with status='failed'
// and attempt_count < 3 that are due (next_retry_at IS NULL or <= now).
// Retries the email via Resend with exponential backoff (5m, 20m, 60m).
// After 3 failed attempts, flips status to 'needs_review' and stops retrying.

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { prefsUrl as signedPrefsUrl, signPrefsLinks } from "../_shared/prefsToken.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-internal-secret",
};

const MAX_ATTEMPTS = 3;
const BACKOFF_MIN = [5, 20, 60]; // minutes before each successive retry
const BATCH_SIZE = 50;
// Do not resurrect historical failures: only retry rows created recently.
const MAX_AGE_HOURS = 24;
const DEFAULT_FROM = "Dr. Lyman Montgomery <hello@coachlyman.com>";
const PUBLIC_ORIGIN = "https://coachlymancom.lovable.app";

function firstNameOf(contact: any): string {
  const meta = contact?.metadata_json || {};
  const fn = (meta.first_name || "").toString().trim();
  if (fn) return fn;
  const n = (contact?.name || "").toString().trim();
  if (n) return n.split(/\s+/)[0];
  return "there";
}

function personalize(html: string, contact: any): string {
  return html
    .replace(/\{\{\s*first_name\s*\}\}/gi, firstNameOf(contact))
    .replace(/\{\{\s*name\s*\}\}/gi, contact?.name || "there")
    .replace(/\{\{\s*agency\s*\}\}/gi, contact?.agency_name || "your agency")
    .replace(/\{\{\s*email\s*\}\}/gi, contact?.email || "");
}

async function resendSend(resendKey: string, payload: Record<string, unknown>): Promise<string> {
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.message || `Resend error ${resp.status}`);
  return data.id;
}


serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN") ?? "";
    const resendKey = Deno.env.get("RESEND_API_KEY") ?? "";

    const provided = req.headers.get("x-internal-secret") ?? "";
    const ok = (serviceRoleKey && provided === serviceRoleKey) ||
               (cronToken && provided === cronToken);
    if (!ok) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!resendKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY missing" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
    const nowIso = new Date().toISOString();
    const ageCutoff = new Date(Date.now() - MAX_AGE_HOURS * 3600 * 1000).toISOString();

    // Pick due failed sends (recent only — never resurrect historical failures)
    const { data: due, error } = await supabase
      .from("broadcast_sends")
      .select("id, campaign_id, contact_id, email, subject, attempt_count")
      .eq("status", "failed")
      .lt("attempt_count", MAX_ATTEMPTS)
      .gte("created_at", ageCutoff)
      .or(`next_retry_at.is.null,next_retry_at.lte.${nowIso}`)
      .limit(BATCH_SIZE);

    if (error) throw error;

    let retried = 0, succeeded = 0, failed = 0, dead = 0, skipped = 0;

    // Cache campaign html/sender by id
    const campaignCache = new Map<string, { subject: string; html: string; from: string; replyTo?: string }>();

    for (const s of (due ?? [])) {
      if (!s.campaign_id) continue;
      const emailLower = String(s.email).toLowerCase();

      // Honor unsubscribes recorded after the original attempt
      const { data: unsub } = await supabase
        .from("email_unsubscribes")
        .select("id").eq("email", emailLower).limit(1);
      const { data: contactRow } = await supabase
        .from("broadcast_contacts")
        .select("id, name, email, agency_name, metadata_json, status")
        .eq("id", s.contact_id ?? "00000000-0000-0000-0000-000000000000")
        .maybeSingle();

      if ((unsub && unsub.length > 0) || (contactRow && contactRow.status !== "active")) {
        await supabase.from("broadcast_sends")
          .update({ status: "suppressed", next_retry_at: null, error_message: "unsubscribed or inactive" })
          .eq("id", s.id);
        skipped++;
        continue;
      }

      let camp = campaignCache.get(s.campaign_id);
      if (!camp) {
        const { data: c } = await supabase
          .from("broadcast_campaigns")
          .select("subject, html_body, segment_filter")
          .eq("id", s.campaign_id)
          .maybeSingle();
        if (!c) continue;
        const filter = (c.segment_filter as Record<string, any>) || {};
        const fromEmail = filter.from_email || null;
        const fromName = filter.from_name || null;
        camp = {
          subject: c.subject ?? s.subject ?? "",
          html: c.html_body ?? "",
          from: fromEmail ? (fromName ? `${fromName} <${fromEmail}>` : fromEmail) : DEFAULT_FROM,
          replyTo: filter.reply_to || (String(fromEmail || "").toLowerCase().includes("ebn@") ? "ebnakroncanton@gmail.com" : "info@focuseddriven.com"),
        };
        campaignCache.set(s.campaign_id, camp);
      }

      const nextAttempt = (s.attempt_count ?? 1) + 1;
      retried++;

      const prefsUrl = await signedPrefsUrl(PUBLIC_ORIGIN, emailLower);
      let html = await signPrefsLinks(personalize(camp.html, contactRow ?? { email: emailLower }), emailLower);
      if (!html.includes("unsubscribe")) {
        html += `<p style="text-align:center;font-size:11px;color:#999;margin-top:24px;"><a href="${prefsUrl}" style="color:#999;">Unsubscribe</a></p>`;
      }

      try {
        const resendId = await resendSend(resendKey, {
          from: camp.from,
          ...(camp.replyTo ? { reply_to: camp.replyTo } : {}),
          to: [emailLower],
          subject: camp.subject,
          html,
          headers: {
            "List-Unsubscribe": `<${prefsUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
          tags: [
            { name: "campaign_id", value: s.campaign_id },
            { name: "retry", value: String(nextAttempt) },
          ],
        });


        await supabase
          .from("broadcast_sends")
          .update({
            status: "sent",
            resend_id: resendId,
            sent_at: new Date().toISOString(),
            attempt_count: nextAttempt,
            next_retry_at: null,
            error_message: null,
          })
          .eq("id", s.id);
        succeeded++;
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        if (nextAttempt >= MAX_ATTEMPTS) {
          await supabase
            .from("broadcast_sends")
            .update({
              status: "needs_review",
              attempt_count: nextAttempt,
              next_retry_at: null,
              error_message: msg,
            })
            .eq("id", s.id);
          dead++;
        } else {
          const backoffMin = BACKOFF_MIN[nextAttempt - 1] ?? 60;
          const nextAt = new Date(Date.now() + backoffMin * 60 * 1000).toISOString();
          await supabase
            .from("broadcast_sends")
            .update({
              attempt_count: nextAttempt,
              next_retry_at: nextAt,
              error_message: msg,
            })
            .eq("id", s.id);
          failed++;
        }
      }
    }

    return new Response(
      JSON.stringify({ retried, succeeded, retry_scheduled: failed, moved_to_needs_review: dead, skipped }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );

  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.error("[BROADCAST-RETRY]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
