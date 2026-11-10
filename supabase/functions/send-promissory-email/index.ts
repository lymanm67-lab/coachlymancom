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
    const authHeader = req.headers.get("authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
    const anonSupa = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData } = await anonSupa.auth.getUser();
    if (!userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }


    const { noteId } = await req.json();
    if (!noteId) {
      return new Response(JSON.stringify({ error: "noteId is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { data: note, error: noteError } = await supabase
      .from("promissory_notes")
      .select("*, clients(name, email, company)")
      .eq("id", noteId)
      .single();

    if (noteError || !note) {
      return new Response(JSON.stringify({ error: "Promissory note not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const client = note.clients as any;
    if (!client?.email) {
      return new Response(
        JSON.stringify({ error: "Client has no email address on file" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const siteUrl = "https://coachlymancom.lovable.app";
    const noteUrl = `${siteUrl}/promissory-note/${note.share_token}`;
    const clientName = escapeHtml(client.name || "there");
    const noteTitle = escapeHtml(note.title || "Your Promissory Note");
    const principalFormatted = (note.principal_cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Focused Driven Compliance, LLC <info@coachlyman.com>",
        reply_to: "info@focuseddriven.com",
        to: [client.email],
        bcc: ["info@focuseddriven.com"],
        subject: `Promissory Note: ${note.title}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #5C4033; font-size: 24px; margin: 0;">Focused Driven Compliance, LLC</h1>
              <p style="color: #B8860B; font-style: italic; margin: 5px 0 0;">Focus is Freedom.</p>
            </div>

            <p style="font-size: 16px; color: #333;">Hello ${clientName},</p>

            <p style="font-size: 15px; color: #555; line-height: 1.6;">
              Please review the following promissory note for your records and signature:
            </p>

            <p style="font-size: 17px; font-weight: bold; color: #5C4033; margin: 20px 0 5px;">
              ${noteTitle}
            </p>

            <p style="font-size: 15px; color: #555; margin: 0 0 25px;">
              Principal Amount: <strong>${principalFormatted}</strong>
              ${note.interest_rate > 0 ? ` · ${note.interest_rate}% ${note.interest_type} interest` : ""}
              · ${note.term_months} month term
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${noteUrl}"
                 style="background-color: #5C4033; color: #ffffff; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: bold; display: inline-block;">
                View Promissory Note
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />

            <p style="font-size: 14px; color: #555; line-height: 1.5;">
              If you have any questions, feel free to reply to this email or call us at
              <strong>(937) 409-6866</strong>.
            </p>

            <p style="font-size: 14px; color: #555;">
              Warm regards,<br/>
              <strong>Dr. Lyman Montgomery</strong><br/>
              Focused Driven Compliance, LLC<br/>
              <a href="https://coachlyman.com" style="color: #B8860B;">coachlyman.com</a>
            </p>
          </div>
        `,
      }),
    });

    if (!emailRes.ok) {
      const errorData = await emailRes.text();
      console.error("Failed to send promissory note email:", errorData);
      return new Response(
        JSON.stringify({ error: "Failed to send email" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    await supabase
      .from("promissory_notes")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("id", noteId);

    console.log(`Promissory note email sent to ${client.email} for note ${noteId}`);

    return new Response(
      JSON.stringify({ success: true, message: `Promissory note sent to ${client.email}` }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in send-promissory-email:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
