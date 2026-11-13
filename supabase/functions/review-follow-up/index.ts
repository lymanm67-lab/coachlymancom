import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    // Find review requests that were sent 7+ days ago, still pending, and haven't had a reminder
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

    const { data: pendingRequests, error } = await supabase
      .from("review_requests")
      .select("*")
      .eq("status", "sent")
      .is("reminder_sent_at", null)
      .is("completed_at", null)
      .lt("sent_at", sevenDaysAgo);

    if (error) throw error;

    if (!pendingRequests || pendingRequests.length === 0) {
      console.log("[REVIEW-FOLLOWUP] No pending requests need follow-up");
      return new Response(JSON.stringify({ sent: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[REVIEW-FOLLOWUP] Sending reminders to ${pendingRequests.length} clients`);

    let sent = 0;
    let failed = 0;

    for (const request of pendingRequests) {
      const firstName = request.client_name?.split(" ")[0] || "there";
      const platform = request.platform || "website";

      let reviewUrl = "https://www.coachlyman.com/reviews/submit";
      if (platform === "google") {
        reviewUrl = "https://g.page/r/coachlyman/review";
      } else if (platform === "trustpilot") {
        reviewUrl = "https://www.trustpilot.com/review/coachlyman.com";
      }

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
          I wanted to follow up — I'd really love to hear about your experience working together. Your feedback means the world and helps others discover the transformation that's possible.
        </p>
        
        <p style="font-size: 15px; line-height: 1.6;">
          It only takes about 2 minutes. Would you share a quick review?
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${reviewUrl}" style="display: inline-block; background-color: #c9a84c; color: #1a1a1a; padding: 14px 32px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
            ⭐ Leave a Review
          </a>
        </div>
        
        <p style="font-size: 15px; line-height: 1.6;">
          Thank you so much for your time, ${firstName}. It truly makes a difference.
        </p>
        
        <p style="font-size: 15px;">
          With gratitude,<br />
          <strong>Dr. Lyman Montgomery</strong>
        </p>
        
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;" />
        <p style="font-size: 11px; color: #aaa; text-align: center;">
          This is a friendly reminder. If you've already left a review, thank you! Please disregard this message.
        </p>
      </body>
      </html>`;

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: "Dr. Lyman Montgomery <noreply@coachlyman.com>",
            to: [request.client_email],
            subject: `${firstName}, your feedback would mean so much ⭐`,
            html: emailHtml,
          }),
        });

        if (res.ok) {
          sent++;
          console.log(`[REVIEW-FOLLOWUP] ✓ Reminder sent to ${request.client_email}`);

          await supabase
            .from("review_requests")
            .update({ reminder_sent_at: new Date().toISOString() })
            .eq("id", request.id);
        } else {
          const errText = await res.text();
          console.error(`[REVIEW-FOLLOWUP] ✗ Failed for ${request.client_email}: ${errText}`);
          failed++;
        }
      } catch (emailErr) {
        console.error(`[REVIEW-FOLLOWUP] ✗ Error for ${request.client_email}:`, emailErr);
        failed++;
      }
    }

    console.log(`[REVIEW-FOLLOWUP] Complete: ${sent} sent, ${failed} failed`);

    return new Response(JSON.stringify({ sent, failed, total: pendingRequests.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("[REVIEW-FOLLOWUP] Fatal:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
