import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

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
    const internalSecret = req.headers.get("x-internal-secret");
    if (!internalSecret || internalSecret !== Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { proposalTitle, clientName, clientCompany, signerName, acceptedAt } = await req.json();

    if (!proposalTitle) {
      return new Response(JSON.stringify({ error: "proposalTitle is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const title = escapeHtml(proposalTitle);
    const client = escapeHtml(clientCompany || clientName || "Unknown Client");
    const signer = escapeHtml(signerName || "Unknown");
    const date = acceptedAt
      ? new Date(acceptedAt).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })
      : new Date().toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" });

    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: "Focused Driven Compliance, LLC <info@coachlyman.com>",
        to: ["info@focuseddriven.com"],
        subject: `✅ Proposal Accepted: ${proposalTitle}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #5C4033; font-size: 24px; margin: 0;">Proposal Accepted!</h1>
            </div>

            <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <p style="font-size: 16px; color: #166534; margin: 0 0 10px; font-weight: bold;">
                🎉 Great news — a proposal has been accepted!
              </p>
              <table style="width: 100%; font-size: 14px; color: #333;">
                <tr><td style="padding: 6px 0; font-weight: bold; width: 120px;">Proposal:</td><td>${title}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Client:</td><td>${client}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Signed by:</td><td>${signer}</td></tr>
                <tr><td style="padding: 6px 0; font-weight: bold;">Accepted at:</td><td>${date}</td></tr>
              </table>
            </div>

            <p style="font-size: 14px; color: #555; line-height: 1.5;">
              Log in to your admin dashboard to view the signed proposal and next steps.
            </p>

            <div style="text-align: center; margin: 25px 0;">
              <a href="https://coachlymancom.lovable.app/admin/documents"
                 style="background-color: #5C4033; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 8px; font-size: 15px; font-weight: bold; display: inline-block;">
                View in Dashboard
              </a>
            </div>

            <hr style="border: none; border-top: 1px solid #eee; margin: 25px 0;" />
            <p style="font-size: 12px; color: #999; text-align: center;">
              Focused Driven Compliance, LLC · Automated Notification
            </p>
          </div>
        `,
      }),
    });

    if (!emailRes.ok) {
      const errorData = await emailRes.text();
      console.error("Failed to send acceptance notification:", errorData);
      return new Response(
        JSON.stringify({ error: "Failed to send notification" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`Proposal acceptance notification sent for: ${proposalTitle}`);

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in notify-proposal-accepted:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
});
