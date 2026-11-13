import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { prefsUrl, signPrefsLinks } from "../_shared/prefsToken.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface SendOpts {
  to: string;
  subject: string;
  html: string;
  from: string;
  replyTo?: string;
  headers?: Record<string, string>;
  tags?: Array<{ name: string; value: string }>;
  resendKey: string;
}

async function sendEmail(opts: SendOpts): Promise<string> {
  const body: Record<string, unknown> = {
    from: opts.from,
    to: [opts.to],
    subject: opts.subject,
    html: opts.html,
  };
  if (opts.replyTo) body.reply_to = opts.replyTo;
  if (opts.headers) body.headers = opts.headers;
  if (opts.tags) body.tags = opts.tags;

  // Retry once on 429
  for (let attempt = 0; attempt < 2; attempt++) {
    const resp = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${opts.resendKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (resp.status === 429 && attempt === 0) {
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }
    const data = await resp.json();
    if (!resp.ok) throw new Error(data?.message || `Resend error ${resp.status}`);
    return data.id;
  }
  throw new Error("Resend 429 after retry");
}

function firstNameOf(contact: { name?: string | null; metadata_json?: any }): string {
  const meta = contact.metadata_json || {};
  const fn = (meta.first_name || "").toString().trim();
  if (fn) return fn;
  const n = (contact.name || "").toString().trim();
  if (n) return n.split(/\s+/)[0];
  return "there";
}

function personalize(html: string, contact: any): string {
  const first = firstNameOf(contact);
  return html
    .replace(/\{\{\s*first_name\s*\}\}/gi, first)
    .replace(/\{\{\s*name\s*\}\}/gi, contact.name || "there")
    .replace(/\{\{\s*agency\s*\}\}/gi, contact.agency_name || "your agency")
    .replace(/\{\{\s*email\s*\}\}/gi, contact.email);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const providedSecret = req.headers.get("x-internal-secret") ?? "";
    const isInternal = serviceRoleKey.length > 0 && providedSecret === serviceRoleKey;

    const serviceClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    if (!isInternal) {
      const authHeader = req.headers.get("Authorization")!;
      const token = authHeader.replace("Bearer ", "");
      const anonClient = createClient(
        Deno.env.get("SUPABASE_URL") ?? "",
        Deno.env.get("SUPABASE_ANON_KEY") ?? ""
      );
      const { data: userData } = await anonClient.auth.getUser(token);
      if (!userData.user) throw new Error("Not authenticated");

      const { data: roles } = await serviceClient
        .from("user_roles")
        .select("role")
        .eq("user_id", userData.user.id)
        .eq("role", "admin");
      if (!roles || roles.length === 0) throw new Error("Unauthorized");
    }

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const body = await req.json();
    const {
      action,
      campaign_id,
      test,
      to,
      subject: testSubject,
      html_body: testHtml,
      test_recipients,
    } = body;
    const DEFAULT_FROM = "Coach Lyman <info@coachlyman.com>";
    const DEFAULT_REPLY_TO = "info@focuseddriven.com";

    // Legacy test send: single arbitrary email
    if (test && to && testSubject && testHtml) {
      const resendId = await sendEmail({
        to, subject: testSubject, html: testHtml, from: DEFAULT_FROM, replyTo: DEFAULT_REPLY_TO, resendKey,
      });
      return new Response(JSON.stringify({ success: true, resend_id: resendId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "send_campaign") {
      const { data: campaign, error: cErr } = await serviceClient
        .from("broadcast_campaigns")
        .select("*")
        .eq("id", campaign_id)
        .single();
      if (cErr || !campaign) throw new Error("Campaign not found");

      const filter = (campaign.segment_filter as Record<string, any>) || {};
      const fromEmail = filter.from_email || null;
      const fromName = filter.from_name || null;
      // EBN sends always come from the EBN sender; member replies go to the EBN inbox.
      const EBN_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];
      const filterTags = Array.isArray(filter.tags) ? filter.tags.map(String) : [];
      const isEbn = filterTags.some((t) => EBN_TAGS.includes(t)) ||
        String(filter.resend_campaign_tag || "").includes("ebn");
      const EBN_FROM = "Akron/Canton Ebony Bobcat Network <ebn@coachlyman.com>";
      const EBN_REPLY_TO = "ebnakroncanton@gmail.com";
      const from = isEbn
        ? EBN_FROM
        : fromEmail
          ? (fromName ? `${fromName} <${fromEmail}>` : fromEmail)
          : DEFAULT_FROM;
      const replyTo = isEbn ? EBN_REPLY_TO : (filter.reply_to || DEFAULT_REPLY_TO);
      const campaignTagName = filter.resend_campaign_tag || "broadcast";

      const baseUrl = Deno.env.get("SUPABASE_URL") ?? "";
      const trackFnUrl = `${baseUrl}/functions/v1/email-track`;
      const publicOrigin = "https://coachlymancom.lovable.app";

      // ---- test_recipients mode: one send per address, no segment lookup ----
      if (Array.isArray(test_recipients) && test_recipients.length > 0) {
        const results: any[] = [];
        for (const rawAddr of test_recipients) {
          const addr = String(rawAddr).trim();
          if (!addr) continue;
          try {
            // Use the recipient's real saved contact name when available
            const { data: realContact } = await serviceClient
              .from("broadcast_contacts")
              .select("email, name, metadata_json")
              .ilike("email", addr)
              .limit(1)
              .maybeSingle();
            const previewContact = realContact ?? { email: addr, name: "", metadata_json: {} };
            const html = await signPrefsLinks(personalize(campaign.html_body, previewContact), addr);
            const id = await sendEmail({
              to: addr,
              subject: body.exact_copy === true ? campaign.subject : `[PREVIEW] ${campaign.subject}`,
              html,
              from,
              replyTo,
              headers: {
                "List-Unsubscribe": `<${await prefsUrl(publicOrigin, addr)}>`,
                "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
              },
              tags: [
                { name: "campaign", value: campaignTagName },
                { name: "mode", value: "preview" },
              ],
              resendKey,
            });
            results.push({ to: addr, resend_id: id });
          } catch (e) {
            results.push({ to: addr, error: e instanceof Error ? e.message : String(e) });
          }
        }
        return new Response(JSON.stringify({ success: true, preview: true, results }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // ---- Full-list send ----
      // Paginate through all matching active contacts
      const pageSize = 1000;
      let offset = 0;
      const contacts: any[] = [];
      while (true) {
        let q = serviceClient
          .from("broadcast_contacts")
          .select("id, email, name, agency_name, tags, metadata_json, is_unsubscribed")
          .eq("status", "active")
          .or("is_unsubscribed.is.null,is_unsubscribed.eq.false")
          .range(offset, offset + pageSize - 1);

        if (filter.tags && Array.isArray(filter.tags) && filter.tags.length > 0) {
          q = q.overlaps("tags", filter.tags);
        }
        if (filter.source) q = q.eq("source", filter.source);

        const { data: page, error: qErr } = await q;
        if (qErr) throw new Error(`Query error: ${qErr.message}`);
        if (!page || page.length === 0) break;
        contacts.push(...page);
        if (page.length < pageSize) break;
        offset += pageSize;
      }

      if (contacts.length === 0) throw new Error("No matching contacts");

      // Load unsubscribed set once
      const { data: unsubRows } = await serviceClient
        .from("email_unsubscribes")
        .select("email, resubscribed_at");
      const unsubSet = new Set(
        (unsubRows || [])
          .filter((r: any) => !r.resubscribed_at)
          .map((r: any) => (r.email || "").toLowerCase())
      );

      // Load already-sent set for THIS campaign so re-invocations resume.
      // Paginate — a single campaign can exceed the 1000-row default.
      const alreadySent = new Set<string>();
      {
        let off = 0;
        while (true) {
          const { data: sentRows } = await serviceClient
            .from("broadcast_sends")
            .select("email")
            .eq("campaign_id", campaign.id)
            .in("status", ["sent", "delivered", "bounced", "complained"])
            .range(off, off + 999);
          if (!sentRows || sentRows.length === 0) break;
          for (const r of sentRows) alreadySent.add((r.email || "").toLowerCase());
          if (sentRows.length < 1000) break;
          off += 1000;
        }
      }

      // Exclude contacts carrying any excluded tag (e.g. EBN list)

      const excludeTags: string[] = Array.isArray(filter.exclude_tags) ? filter.exclude_tags : [];
      const excludedEmails = new Set<string>();
      if (excludeTags.length > 0) {
        let off = 0;
        while (true) {
          const { data: exRows } = await serviceClient
            .from("broadcast_contacts")
            .select("email")
            .overlaps("tags", excludeTags)
            .range(off, off + 999);
          if (!exRows || exRows.length === 0) break;
          for (const r of exRows) excludedEmails.add((r.email || "").toLowerCase());
          if (exRows.length < 1000) break;
          off += 1000;
        }
      }

      // ---- A/B split support ----
      // segment_filter: { ab_test_id: "<shared id>", ab_group: "A"|"B", ab_split: 50 }
      // Deterministic bucket per email so the same address always lands in the
      // same group, and never receives both variants.
      const abTestId: string | null = filter.ab_test_id || null;
      const abGroup: string | null = filter.ab_group || null;
      const abSplit: number = Number.isFinite(Number(filter.ab_split)) ? Number(filter.ab_split) : 50;

      const abSiblingSent = new Set<string>();
      if (abTestId && abGroup) {
        const { data: siblings } = await serviceClient
          .from("broadcast_campaigns")
          .select("id, segment_filter")
          .neq("id", campaign.id);
        const siblingIds = (siblings || [])
          .filter((s: any) => (s.segment_filter || {}).ab_test_id === abTestId)
          .map((s: any) => s.id);
        for (const sid of siblingIds) {
          let off = 0;
          while (true) {
            const { data: rows } = await serviceClient
              .from("broadcast_sends")
              .select("email")
              .eq("campaign_id", sid)
              .range(off, off + 999);
            if (!rows || rows.length === 0) break;
            for (const r of rows) abSiblingSent.add((r.email || "").toLowerCase());
            if (rows.length < 1000) break;
            off += 1000;
          }
        }
      }

      const abBucket = (email: string): number => {
        let h = 2166136261;
        const key = `${abTestId || ""}:${email}`;
        for (let i = 0; i < key.length; i++) {
          h ^= key.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return Math.abs(h) % 100;
      };

      // Dedupe by lower(email); skip unsubs and already-sent-for-this-campaign
      const seen = new Set<string>();
      const recipients = contacts.filter((c) => {
        const e = (c.email || "").toLowerCase();
        if (!e || seen.has(e) || unsubSet.has(e) || alreadySent.has(e) || excludedEmails.has(e)) return false;
        if (abTestId && abGroup) {
          if (abSiblingSent.has(e)) return false;
          const inA = abBucket(e) < abSplit;
          if (abGroup === "A" ? !inA : inA) return false;
        }

        seen.add(e);
        return true;
      });

      // ---- Daily send budget guard ----
      // Resend enforces a daily cap. Pace sends under the cap and defer the
      // remainder to the next day instead of burning them as failures.
      const DAILY_CAP = Number(Deno.env.get("BROADCAST_DAILY_CAP") ?? "9000");
      const dayStart = new Date();
      dayStart.setUTCHours(0, 0, 0, 0);
      const { count: sentToday } = await serviceClient
        .from("broadcast_sends")
        .select("id", { count: "exact", head: true })
        .eq("status", "sent")
        .gte("sent_at", dayStart.toISOString());
      const budget = Math.max(0, DAILY_CAP - (sentToday ?? 0));

      const nextRunIso = (() => {
        const d = new Date(dayStart);
        d.setUTCDate(d.getUTCDate() + 1);
        d.setUTCHours(11, 0, 0, 0); // ~7am ET next day
        return d.toISOString();
      })();

      const allRecipients = recipients;
      const batch = allRecipients.slice(0, budget);
      const deferredCount = allRecipients.length - batch.length;

      if (batch.length === 0 && deferredCount > 0) {
        await serviceClient
          .from("broadcast_campaigns")
          .update({ status: "scheduled", scheduled_at: nextRunIso, updated_at: new Date().toISOString() })
          .eq("id", campaign.id);
        return new Response(
          JSON.stringify({
            success: true,
            started: false,
            deferred: deferredCount,
            resumes_at: nextRunIso,
            reason: "daily send cap reached",
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Mark campaign as sending so scheduler can detect stalls
      await serviceClient
        .from("broadcast_campaigns")
        .update({ status: "sending", updated_at: new Date().toISOString() })
        .eq("id", campaign.id);

      // Total remaining to send in this invocation
      const remainingCount = batch.length;
      const alreadySentCount = alreadySent.size;

      // Background processing: allow HTTP response to return immediately so
      // the caller (scheduler / manual invoke) is not blocked. If the runtime
      // is killed mid-run, the scheduler retries and dedup skips completed rows.
      const processAll = async () => {

        let sent = 0;
        let failed = 0;
        const startedAt = Date.now();

        for (const contact of batch) {
          const trackingId = crypto.randomUUID();
          const emailLower = contact.email.toLowerCase();

          let html = await signPrefsLinks(personalize(campaign.html_body, contact), emailLower);
          const signedPrefsUrl = await prefsUrl(publicOrigin, emailLower);

          html = html.replace(
            /href="(https?:\/\/[^"]+)"/g,
            (match, url) => {
              if (url.includes("unsubscribe") || url.includes("email-track")) return match;
              return `href="${trackFnUrl}?t=${trackingId}&type=click&url=${encodeURIComponent(url)}"`;
            }
          );

          if (html.includes("</body>")) {
            html = html.replace(
              "</body>",
              `<img src="${trackFnUrl}?t=${trackingId}&type=open" width="1" height="1" style="display:none;" alt="" /></body>`
            );
          } else {
            html += `<img src="${trackFnUrl}?t=${trackingId}&type=open" width="1" height="1" style="display:none;" alt="" />`;
          }

          if (!html.includes("unsubscribe")) {
            html += `<p style="text-align:center;font-size:11px;color:#999;margin-top:24px;"><a href="${signedPrefsUrl}" style="color:#999;">Unsubscribe</a> | <a href="${signedPrefsUrl}" style="color:#999;">Manage preferences</a></p>`;
          }

          const contactTags: string[] = Array.isArray(contact.tags) ? contact.tags : [];
          const segment = contactTags.includes("focusos-import") ? "focusos-import" : "coachlyman";

          try {
            const resendId = await sendEmail({
              to: emailLower,
              subject: campaign.subject,
              html,
              from,
              replyTo,
              headers: {
                "List-Unsubscribe": `<${signedPrefsUrl}>`,
                "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
              },
              tags: [
                { name: "campaign", value: campaignTagName },
                { name: "segment", value: segment },
              ],
              resendKey,
            });
            await serviceClient.from("broadcast_sends").insert({
              contact_id: contact.id,
              campaign_id: campaign.id,
              email: emailLower,
              subject: campaign.subject,
              status: "sent",
              resend_id: resendId,
              sent_at: new Date().toISOString(),
              tracking_id: trackingId,
              variant: abGroup,
            });
            sent++;
          } catch (err) {
            failed++;
            await serviceClient.from("broadcast_sends").insert({
              contact_id: contact.id,
              campaign_id: campaign.id,
              email: emailLower,
              subject: campaign.subject,
              status: "failed",
              error_message: err instanceof Error ? err.message : String(err),
              tracking_id: trackingId,
              variant: abGroup,
            });
          }

          // Liveness ping every 50 for scheduler stall detection
          if ((sent + failed) % 50 === 0) {
            await serviceClient
              .from("broadcast_campaigns")
              .update({ updated_at: new Date().toISOString() })
              .eq("id", campaign.id);
          }

          // Throttle to ~8/sec
          if ((sent + failed) % 8 === 0) {
            const elapsed = Date.now() - startedAt;
            const expected = ((sent + failed) / 8) * 1000;
            if (expected > elapsed) await new Promise((r) => setTimeout(r, expected - elapsed));
          }
        }

        // Loop finished naturally. Everything queued in this invocation is done.
        // Mark as sent with cumulative totals from broadcast_sends.
        const { count: sentTotal } = await serviceClient
          .from("broadcast_sends")
          .select("id", { count: "exact", head: true })
          .eq("campaign_id", campaign.id)
          .eq("status", "sent");
        const { count: failedTotal } = await serviceClient
          .from("broadcast_sends")
          .select("id", { count: "exact", head: true })
          .eq("campaign_id", campaign.id)
          .eq("status", "failed");

        await serviceClient
          .from("broadcast_campaigns")
          .update({
            status: deferredCount > 0 ? "scheduled" : "sent",
            ...(deferredCount > 0 ? { scheduled_at: nextRunIso } : {}),
            sent_at: new Date().toISOString(),
            total_sent: sentTotal ?? 0,
            total_failed: failedTotal ?? 0,
            updated_at: new Date().toISOString(),
          })
          .eq("id", campaign.id);
      };

      // Kick off background processing; return response now.
      // @ts-ignore EdgeRuntime is provided by Supabase Deno runtime
      if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
        // @ts-ignore
        EdgeRuntime.waitUntil(processAll());
      } else {
        // Fallback (local dev): fire-and-forget
        processAll().catch((e) => console.error("[BROADCAST-SEND bg]", e));
      }

      return new Response(
        JSON.stringify({
          success: true,
          started: true,
          campaign_id: campaign.id,
          already_sent_before: alreadySentCount,
          queued_this_run: remainingCount,
          deferred_to_next_day: deferredCount,
          ...(deferredCount > 0 ? { resumes_at: nextRunIso } : {}),
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }


    if (action === "process_sequences") {
      const now = new Date().toISOString();
      const { data: dueEnrollments } = await serviceClient
        .from("broadcast_enrollments")
        .select("*, broadcast_contacts(id, email, name, agency_name, metadata_json), broadcast_sequences(id, name)")
        .eq("status", "active")
        .lte("next_send_at", now)
        .limit(50);

      if (!dueEnrollments || dueEnrollments.length === 0) {
        return new Response(JSON.stringify({ success: true, processed: 0 }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      let processed = 0;
      for (const enrollment of dueEnrollments) {
        const contact = enrollment.broadcast_contacts as any;
        if (!contact) continue;

        const { data: steps } = await serviceClient
          .from("broadcast_sequence_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .order("step_order", { ascending: true });

        if (!steps || enrollment.current_step >= steps.length) {
          await serviceClient
            .from("broadcast_enrollments")
            .update({ status: "completed", completed_at: now })
            .eq("id", enrollment.id);
          continue;
        }

        const step = steps[enrollment.current_step];
        const html = await signPrefsLinks(personalize(step.html_body, contact), contact.email);

        try {
          const resendId = await sendEmail({
            to: contact.email,
            subject: step.subject,
            html,
            from: DEFAULT_FROM,
            replyTo: DEFAULT_REPLY_TO,
            resendKey,
          });
          await serviceClient.from("broadcast_sends").insert({
            contact_id: contact.id,
            sequence_id: enrollment.sequence_id,
            step_id: step.id,
            email: contact.email,
            subject: step.subject,
            status: "sent",
            resend_id: resendId,
            sent_at: now,
          });

          const nextStep = enrollment.current_step + 1;
          if (nextStep >= steps.length) {
            await serviceClient
              .from("broadcast_enrollments")
              .update({ current_step: nextStep, status: "completed", completed_at: now })
              .eq("id", enrollment.id);
          } else {
            const nextDelayHours = steps[nextStep].delay_hours || 24;
            const nextSendAt = new Date(Date.now() + nextDelayHours * 3600000).toISOString();
            await serviceClient
              .from("broadcast_enrollments")
              .update({ current_step: nextStep, next_send_at: nextSendAt })
              .eq("id", enrollment.id);
          }
          processed++;
        } catch (err) {
          console.error(`[SEQ] Failed for contact ${contact.id}:`, err);
          await serviceClient.from("broadcast_sends").insert({
            contact_id: contact.id,
            sequence_id: enrollment.sequence_id,
            step_id: step.id,
            email: contact.email,
            subject: step.subject,
            status: "failed",
            error_message: err instanceof Error ? err.message : String(err),
          });
        }
      }

      return new Response(JSON.stringify({ success: true, processed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    throw new Error(`Unknown action: ${action}`);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[BROADCAST-SEND]", msg);
    return new Response(JSON.stringify({ error: msg }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
