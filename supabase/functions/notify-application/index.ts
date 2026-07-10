import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { applicationId } = await req.json();
    if (!applicationId) {
      return new Response(JSON.stringify({ error: "applicationId required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const supabase = createClient(supabaseUrl, serviceKey);

    // Fetch the application; only notify if it was created recently (anti-spam)
    const { data: app, error } = await supabase
      .from("consulting_applications")
      .select("*")
      .eq("id", applicationId)
      .single();

    if (error || !app) {
      return new Response(JSON.stringify({ error: "Application not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const createdAt = app.created_at ? new Date(app.created_at).getTime() : 0;
    if (Date.now() - createdAt > 15 * 60 * 1000) {
      return new Response(JSON.stringify({ error: "stale" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Idempotency: send only once per application
    const { error: dedupeErr } = await supabase
      .from("notification_dedupe")
      .insert({ kind: "application", resource_id: String(applicationId) });
    if (dedupeErr) {
      return new Response(JSON.stringify({ ok: true, deduped: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Send admin notification
    if (resendKey) {
      // Notify admin
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Coach Lyman <notifications@coachlyman.com>",
          to: ["coachlyman@gmail.com"],
          subject: `🔔 New Consulting Application: ${app.name} — ${app.agency_name}`,
          html: `
            <h2>New Consulting Application Received</h2>
            <table style="border-collapse:collapse;width:100%">
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Name</td><td style="padding:8px;border:1px solid #ddd">${app.name}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Email</td><td style="padding:8px;border:1px solid #ddd">${app.email}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Agency</td><td style="padding:8px;border:1px solid #ddd">${app.agency_name}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Phone</td><td style="padding:8px;border:1px solid #ddd">${app.phone || "N/A"}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Years Operating</td><td style="padding:8px;border:1px solid #ddd">${app.years_operating || "N/A"}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Employees</td><td style="padding:8px;border:1px solid #ddd">${app.employee_count || "N/A"}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Revenue Range</td><td style="padding:8px;border:1px solid #ddd">${app.monthly_revenue_range || "N/A"}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Challenges</td><td style="padding:8px;border:1px solid #ddd">${app.current_challenges || "N/A"}</td></tr>
              <tr><td style="padding:8px;border:1px solid #ddd;font-weight:bold">Investment Readiness</td><td style="padding:8px;border:1px solid #ddd">${app.investment_readiness || "N/A"}</td></tr>
            </table>
          `,
        }),
      });

      // Send applicant confirmation
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: "Dr. Lyman Montgomery <hello@coachlyman.com>",
          to: [app.email],
          subject: "Your Application Has Been Received — Next Steps",
          html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
              <h2 style="color:#1a365d">Thank You, ${app.name}!</h2>
              <p>Your consulting application has been received and is under review.</p>
              <p>Here's what happens next:</p>
              <ol>
                <li><strong>Application Review</strong> — Our team will review your application within 24-48 hours.</li>
                <li><strong>Qualification Call</strong> — If approved, you'll receive a link to schedule your strategy session with Dr. Montgomery.</li>
                <li><strong>Custom Roadmap</strong> — During the strategy session, we'll create a personalized implementation plan for your agency.</li>
              </ol>
              <p>In the meantime, you may want to:</p>
              <ul>
                <li><a href="https://coachlyman.com/compliance-scorecard">Take the Compliance Risk Scorecard</a></li>
                <li><a href="https://coachlyman.com/webinar">Register for our upcoming training</a></li>
                <li><a href="https://coachlyman.com/blog">Read our latest compliance insights</a></li>
              </ul>
              <p style="margin-top:24px">Looking forward to working with you,<br><strong>Dr. Lyman A. Montgomery III</strong><br>Focused Driven Compliance Advisors</p>
            </div>
          `,
        }),
      });
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
