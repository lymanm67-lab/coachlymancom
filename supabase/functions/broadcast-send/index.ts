import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function sendEmail(to: string, subject: string, htmlBody: string, resendKey: string) {
  const resp = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: "Coach Lyman <info@coachlyman.com>",
      to: [to],
      subject,
      html: htmlBody,
    }),
  });
  const data = await resp.json();
  if (!resp.ok) throw new Error(data?.message || `Resend error ${resp.status}`);
  return data.id;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization")!;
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

    const resendKey = Deno.env.get("RESEND_API_KEY");
    if (!resendKey) throw new Error("RESEND_API_KEY not configured");

    const body = await req.json();
    const { action, campaign_id, sequence_step_id, test, to, subject: testSubject, html_body: testHtml } = body;

    // Test send: send a single email to a specified address
    if (test && to && testSubject && testHtml) {
      const resendId = await sendEmail(to, testSubject, testHtml, resendKey);
      return new Response(JSON.stringify({ success: true, resend_id: resendId }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "send_campaign") {
      // Fetch campaign
      const { data: campaign, error: cErr } = await serviceClient
        .from("broadcast_campaigns")
        .select("*")
        .eq("id", campaign_id)
        .single();
      if (cErr || !campaign) throw new Error("Campaign not found");

      // Build contact query with segment filter
      let query = serviceClient
        .from("broadcast_contacts")
        .select("id, email, name, agency_name, tags")
        .eq("status", "active");

      const filter = campaign.segment_filter as Record<string, any> || {};
      if (filter.tags && Array.isArray(filter.tags) && filter.tags.length > 0) {
        query = query.overlaps("tags", filter.tags);
      }
      if (filter.source) {
        query = query.eq("source", filter.source);
      }

      const { data: contacts, error: qErr } = await query.limit(1000);
      if (qErr) throw new Error(`Query error: ${qErr.message}`);
      if (!contacts || contacts.length === 0) throw new Error("No matching contacts");

      let sent = 0;
      let failed = 0;

      for (const contact of contacts) {
        // Personalize
        let html = campaign.html_body
          .replace(/\{\{name\}\}/g, contact.name || "there")
          .replace(/\{\{agency\}\}/g, contact.agency_name || "your agency")
          .replace(/\{\{email\}\}/g, contact.email);

        try {
          const resendId = await sendEmail(contact.email, campaign.subject, html, resendKey);
          await serviceClient.from("broadcast_sends").insert({
            contact_id: contact.id,
            campaign_id: campaign.id,
            email: contact.email,
            subject: campaign.subject,
            status: "sent",
            resend_id: resendId,
            sent_at: new Date().toISOString(),
          });
          sent++;
        } catch (err) {
          failed++;
          await serviceClient.from("broadcast_sends").insert({
            contact_id: contact.id,
            campaign_id: campaign.id,
            email: contact.email,
            subject: campaign.subject,
            status: "failed",
            error_message: err instanceof Error ? err.message : String(err),
          });
        }

        // Rate limit: ~10 emails/sec
        if (sent % 10 === 0) await new Promise((r) => setTimeout(r, 1000));
      }

      // Update campaign status
      await serviceClient
        .from("broadcast_campaigns")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", campaign.id);

      return new Response(JSON.stringify({ success: true, sent, failed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "process_sequences") {
      // Find enrollments that are due
      const now = new Date().toISOString();
      const { data: dueEnrollments } = await serviceClient
        .from("broadcast_enrollments")
        .select("*, broadcast_contacts(id, email, name, agency_name), broadcast_sequences(id, name)")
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

        // Get current step
        const { data: steps } = await serviceClient
          .from("broadcast_sequence_steps")
          .select("*")
          .eq("sequence_id", enrollment.sequence_id)
          .order("step_order", { ascending: true });

        if (!steps || enrollment.current_step >= steps.length) {
          // Sequence complete
          await serviceClient
            .from("broadcast_enrollments")
            .update({ status: "completed", completed_at: now })
            .eq("id", enrollment.id);
          continue;
        }

        const step = steps[enrollment.current_step];
        let html = step.html_body
          .replace(/\{\{name\}\}/g, contact.name || "there")
          .replace(/\{\{agency\}\}/g, contact.agency_name || "your agency")
          .replace(/\{\{email\}\}/g, contact.email);

        try {
          const resendId = await sendEmail(contact.email, step.subject, html, resendKey);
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
          console.error(`[SEQ] Failed for ${contact.email}:`, err);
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
