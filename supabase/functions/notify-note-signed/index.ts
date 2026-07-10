import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const escapeHtml = (str: string): string =>
  str.replace(/[&<>"']/g, (char) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] || char
  );

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { noteId } = await req.json();
    if (!noteId) {
      return new Response(JSON.stringify({ error: "noteId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const { data: note, error: noteError } = await supabase
      .from("promissory_notes")
      .select("*, clients(name, email, company)")
      .eq("id", noteId)
      .single();

    if (noteError || !note) {
      return new Response(JSON.stringify({ error: "Note not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Only notify if the note was actually signed (server-side proof)
    if (!note.signed_at) {
      return new Response(JSON.stringify({ error: "not signed" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Idempotency
    const { error: dedupeErr } = await supabase
      .from("notification_dedupe")
      .insert({ kind: "note_signed", resource_id: String(noteId) });
    if (dedupeErr) {
      return new Response(JSON.stringify({ ok: true, deduped: true }), {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const client = note.clients as any;
    const clientName = escapeHtml(client?.company || client?.name || "Unknown");
    const noteTitle = escapeHtml(note.title || "Promissory Note");
    const signerName = escapeHtml(note.signer_name || "Unknown");
    const signedAt = note.signed_at
      ? new Date(note.signed_at).toLocaleString("en-US", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "America/New_York",
        })
      : "Just now";
    const principalFormatted = (note.principal_cents / 100).toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
    });
    const siteUrl = "https://coachlymancom.lovable.app";
    const noteUrl = `${siteUrl}/promissory-note/${note.share_token}`;
    const dashboardUrl = `${siteUrl}/admin/documents?tab=promissory`;

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Focused Driven Compliance, LLC <info@coachlyman.com>",
        to: ["info@focuseddriven.com"],
        subject: `✅ Promissory Note Signed: ${note.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #5C4033; font-size: 24px; margin: 0;">Promissory Note Signed</h1>
              <p style="color: #16a34a; font-weight: bold; font-size: 14px; margin: 8px 0 0;">✅ Signature Received</p>
            </div>

            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
              <p style="margin: 0 0 8px; font-size: 14px; color: #555;">
                <strong>Note:</strong> ${noteTitle}
              </p>
              <p style="margin: 0 0 8px; font-size: 14px; color: #555;">
                <strong>Client:</strong> ${clientName}
              </p>
              <p style="margin: 0 0 8px; font-size: 14px; color: #555;">
                <strong>Signed By:</strong> ${signerName}
              </p>
              <p style="margin: 0 0 8px; font-size: 14px; color: #555;">
                <strong>Signed At:</strong> ${signedAt} (ET)
              </p>
              <p style="margin: 0; font-size: 14px; color: #555;">
                <strong>Principal:</strong> ${principalFormatted}
              </p>
            </div>

            ${note.signature_hash ? `
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 24px;">
              <p style="margin: 0; font-size: 12px; color: #94a3b8;">
                <strong>Signature Hash:</strong> ${note.signature_hash.substring(0, 32)}…
              </p>
              <p style="margin: 4px 0 0; font-size: 12px; color: #94a3b8;">
                <strong>User Agent:</strong> ${escapeHtml((note.signer_user_agent || "").substring(0, 80))}
              </p>
            </div>
            ` : ""}

            <div style="text-align: center; margin: 24px 0;">
              <a href="${noteUrl}"
                 style="background-color: #5C4033; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: bold; display: inline-block; margin: 0 8px 8px 0;">
                View Signed Note
              </a>
              <a href="${dashboardUrl}"
                 style="background-color: #B8860B; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-size: 14px; font-weight: bold; display: inline-block;">
                Open Dashboard
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />

            <p style="font-size: 12px; color: #999; text-align: center;">
              This is an automated notification from your Promissory Note system.
            </p>
          </div>
        `,
      }),
    });

    if (!emailRes.ok) {
      const errorData = await emailRes.text();
      console.error("Failed to send signing notification:", errorData);
      return new Response(
        JSON.stringify({ error: "Failed to send notification" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Signing notification sent for note ${noteId}`);

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in notify-note-signed:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
