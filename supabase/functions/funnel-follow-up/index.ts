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
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const supabase = createClient(supabaseUrl, serviceKey);

    if (!resendKey) {
      return new Response(JSON.stringify({ error: "RESEND_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get leads who completed scorecard but haven't been enrolled in follow-up
    const { data: recentLeads } = await supabase
      .from("compliance_scorecard_results")
      .select("email, name, risk_level, created_at")
      .gte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order("created_at", { ascending: false });

    if (!recentLeads?.length) {
      return new Response(JSON.stringify({ processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check which leads already have follow-up sends
    const emails = recentLeads.map((l: any) => l.email);
    const { data: existingSends } = await supabase
      .from("broadcast_sends")
      .select("email")
      .in("email", emails)
      .eq("subject", "Your Compliance Assessment Results — What They Mean");

    const sentEmails = new Set((existingSends || []).map((s: any) => s.email));
    const newLeads = recentLeads.filter((l: any) => !sentEmails.has(l.email));

    let sent = 0;
    for (const lead of newLeads) {
      const riskColor = lead.risk_level === "Critical" ? "#dc2626"
        : lead.risk_level === "High" ? "#ea580c"
        : lead.risk_level === "Moderate" ? "#d97706"
        : "#16a34a";

      try {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "Dr. Lyman Montgomery <hello@coachlyman.com>",
            to: [lead.email],
            subject: "Your Compliance Assessment Results — What They Mean",
            html: `
              <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
                <h2 style="color:#1a365d">Hello ${lead.name || "there"},</h2>
                <p>Thank you for taking the Compliance Risk Assessment. Your results indicate a <strong style="color:${riskColor}">${lead.risk_level} Risk</strong> level.</p>
                <p>Here's what this means for your agency:</p>
                ${lead.risk_level === "Critical" || lead.risk_level === "High" ? `
                  <p style="background:#fef2f2;padding:16px;border-radius:8px;border-left:4px solid ${riskColor}">
                    <strong>⚠️ Immediate attention needed.</strong> Your agency may be vulnerable to citations, fines, or operational disruptions. A structured compliance framework can address these gaps quickly.
                  </p>
                ` : `
                  <p style="background:#f0fdf4;padding:16px;border-radius:8px;border-left:4px solid ${riskColor}">
                    <strong>✅ You're on the right track.</strong> There are still areas for improvement that could strengthen your compliance posture and reduce audit stress.
                  </p>
                `}
                <h3 style="color:#1a365d;margin-top:24px">Recommended Next Steps:</h3>
                <ol>
                  <li><strong>Watch our free training</strong> on the 5 compliance systems every agency needs → <a href="https://coachlyman.com/webinar">Register Here</a></li>
                  <li><strong>Explore the FocusOS Framework</strong> that's helped agencies achieve zero-citation audits → <a href="https://coachlyman.com/compliance-accelerator">Learn More</a></li>
                  <li><strong>Book a strategy call</strong> with Dr. Montgomery to discuss your specific challenges → <a href="https://coachlyman.com/strategy-call">Schedule Now</a></li>
                </ol>
                <p style="margin-top:24px">To your compliance success,<br><strong>Dr. Lyman A. Montgomery III</strong><br>Focused Driven Compliance Advisors</p>
              </div>
            `,
          }),
        });

        if (res.ok) {
          // Log the send
          await supabase.from("broadcast_sends").insert({
            email: lead.email,
            subject: "Your Compliance Assessment Results — What They Mean",
            status: "sent",
            sent_at: new Date().toISOString(),
          });
          sent++;
        }
      } catch (e) {
        console.error("Failed to send funnel follow-up:", e);
      }

      // Small delay between sends
      await new Promise((r) => setTimeout(r, 200));
    }

    return new Response(JSON.stringify({ processed: sent }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
