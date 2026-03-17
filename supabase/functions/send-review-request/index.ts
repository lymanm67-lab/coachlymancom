import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Verify admin
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Not authenticated");
    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: authErr } = await supabaseClient.auth.getUser(token);
    if (authErr || !user) throw new Error("Not authenticated");

    const { data: roleData } = await supabaseClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) throw new Error("Admin access required");

    const { email, name, platform } = await req.json();
    if (!email) throw new Error("Email is required");

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const siteUrl = Deno.env.get("SUPABASE_URL")?.replace(".supabase.co", "") || "https://www.coachlyman.com";
    const testimonialUrl = "https://www.coachlyman.com/reviews/submit";

    let reviewUrl = testimonialUrl;
    if (platform === "google") {
      reviewUrl = "https://g.page/r/coachlyman/review"; // Update with actual Google review link
    } else if (platform === "trustpilot") {
      reviewUrl = "https://www.trustpilot.com/review/coachlyman.com";
    }

    const firstName = name?.split(" ")[0] || "there";

    const emailHtml = `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
      <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #1a1a1a; font-size: 24px; margin-bottom: 5px;">Dr. Lyman Montgomery</h1>
        <p style="color: #888; font-size: 14px;">Focused Driven™ Leadership</p>
      </div>
      
      <p style="font-size: 16px;">Hey ${firstName},</p>
      
      <p style="font-size: 15px; line-height: 1.6;">
        I hope this message finds you well! I truly enjoyed working with you and I'd love to hear about your experience.
      </p>
      
      <p style="font-size: 15px; line-height: 1.6;">
        Would you take 2 minutes to share a quick review? Your feedback helps others discover the transformation that's possible.
      </p>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="${reviewUrl}" style="display: inline-block; background-color: #c9a84c; color: #1a1a1a; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
          ⭐ Leave a Review
        </a>
      </div>
      
      ${platform === "website" ? `<p style="font-size: 13px; color: #888; text-align: center;">Or share your story directly on our <a href="${testimonialUrl}" style="color: #c9a84c;">testimonial page</a>.</p>` : ""}
      
      <p style="font-size: 15px; line-height: 1.6;">
        Thank you for being part of this journey. Your voice matters.
      </p>
      
      <p style="font-size: 15px;">
        With gratitude,<br />
        <strong>Dr. Lyman Montgomery</strong>
      </p>
      
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
      <p style="font-size: 11px; color: #aaa; text-align: center;">
        You received this because you worked with Dr. Lyman Montgomery. If this was sent in error, please disregard.
      </p>
    </body>
    </html>`;

    const resendRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Dr. Lyman Montgomery <noreply@coachlyman.com>",
        to: [email],
        subject: `${firstName}, would you share your experience?`,
        html: emailHtml,
      }),
    });

    if (!resendRes.ok) {
      const errBody = await resendRes.text();
      throw new Error(`Failed to send email: ${errBody}`);
    }

    // Update request status
    await supabaseClient
      .from("review_requests")
      .update({ status: "sent", sent_at: new Date().toISOString() })
      .eq("client_email", email)
      .eq("status", "pending");

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error:", message);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
