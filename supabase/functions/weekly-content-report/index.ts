import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Calculate current week (Monday to Sunday)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - mondayOffset - 7); // Last week's Monday
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6); // Last week's Sunday

    const startDate = weekStart.toISOString().split("T")[0];
    const endDate = weekEnd.toISOString().split("T")[0];

    // Fetch performance data for last week
    const { data: performance, error } = await supabase
      .from("content_performance")
      .select("*")
      .gte("date", startDate)
      .lte("date", endDate)
      .order("views", { ascending: false });

    if (error) throw error;

    const rows = performance || [];

    // Aggregate
    const totals = rows.reduce(
      (acc: Record<string, number>, r: Record<string, number | string | null>) => ({
        views: acc.views + ((r.views as number) || 0),
        likes: acc.likes + ((r.likes as number) || 0),
        shares: acc.shares + ((r.shares as number) || 0),
        comments: acc.comments + ((r.comments as number) || 0),
        searchImpressions: acc.searchImpressions + ((r.search_impressions as number) || 0),
        searchClicks: acc.searchClicks + ((r.search_clicks as number) || 0),
        emailSignups: acc.emailSignups + ((r.email_signups as number) || 0),
        funnelEntries: acc.funnelEntries + ((r.funnel_entries as number) || 0),
        appDownloads: acc.appDownloads + ((r.app_downloads as number) || 0),
        revenueCents: acc.revenueCents + ((r.revenue_cents as number) || 0),
      }),
      { views: 0, likes: 0, shares: 0, comments: 0, searchImpressions: 0, searchClicks: 0, emailSignups: 0, funnelEntries: 0, appDownloads: 0, revenueCents: 0 }
    );

    const engagement = totals.likes + totals.shares + totals.comments;
    const conversions = totals.emailSignups + totals.funnelEntries + totals.appDownloads;
    const blogCount = rows.filter((r: Record<string, string>) => r.content_type === "blog").length;
    const socialCount = rows.filter((r: Record<string, string>) => r.content_type === "social").length;

    const topContent = rows.slice(0, 5).map((r: Record<string, string | number | null>) => r.title || "Untitled").join(", ");

    // Save weekly report snapshot
    await supabase.from("weekly_content_reports").insert({
      week_start: startDate,
      week_end: endDate,
      total_views: totals.views,
      total_engagement: engagement,
      total_conversions: conversions,
      top_performing_content: topContent,
      report_data: {
        totals,
        blogCount,
        socialCount,
        topContent: rows.slice(0, 10),
      },
      sent_at: new Date().toISOString(),
    });

    // Build email HTML
    const emailHtml = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:#0f172a;font-family:Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;padding:20px;">
  <div style="background:#1e293b;border-radius:12px;padding:24px;border:1px solid #334155;">
    <h1 style="color:#f1f5f9;font-size:22px;margin:0 0 4px;">📊 Weekly Content Report</h1>
    <p style="color:#94a3b8;font-size:13px;margin:0 0 24px;">${startDate} to ${endDate}</p>

    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:24px;">
      <div style="flex:1;min-width:120px;background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;">
        <p style="color:#60a5fa;font-size:11px;margin:0;">VIEWS</p>
        <p style="color:#f1f5f9;font-size:24px;font-weight:bold;margin:4px 0 0;">${totals.views.toLocaleString()}</p>
      </div>
      <div style="flex:1;min-width:120px;background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;">
        <p style="color:#f472b6;font-size:11px;margin:0;">ENGAGEMENT</p>
        <p style="color:#f1f5f9;font-size:24px;font-weight:bold;margin:4px 0 0;">${engagement.toLocaleString()}</p>
      </div>
      <div style="flex:1;min-width:120px;background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;">
        <p style="color:#4ade80;font-size:11px;margin:0;">SEO IMPRESSIONS</p>
        <p style="color:#f1f5f9;font-size:24px;font-weight:bold;margin:4px 0 0;">${totals.searchImpressions.toLocaleString()}</p>
      </div>
      <div style="flex:1;min-width:120px;background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;">
        <p style="color:#fbbf24;font-size:11px;margin:0;">CONVERSIONS</p>
        <p style="color:#f1f5f9;font-size:24px;font-weight:bold;margin:4px 0 0;">${conversions.toLocaleString()}</p>
      </div>
    </div>

    <div style="background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;margin-bottom:16px;">
      <h2 style="color:#f1f5f9;font-size:14px;margin:0 0 12px;">📈 Breakdown</h2>
      <table style="width:100%;color:#cbd5e1;font-size:13px;">
        <tr><td style="padding:4px 0;">Blog Posts Published</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${blogCount}</td></tr>
        <tr><td style="padding:4px 0;">Social Posts</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${socialCount}</td></tr>
        <tr><td style="padding:4px 0;">Likes</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.likes.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Shares</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.shares.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Comments</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.comments.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Search Clicks</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.searchClicks.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Email Signups</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.emailSignups.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Funnel Entries</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.funnelEntries.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">App Downloads</td><td style="text-align:right;font-weight:bold;color:#f1f5f9;">${totals.appDownloads.toLocaleString()}</td></tr>
        <tr><td style="padding:4px 0;">Revenue</td><td style="text-align:right;font-weight:bold;color:#fbbf24;">$${(totals.revenueCents / 100).toFixed(2)}</td></tr>
      </table>
    </div>

    ${topContent ? `
    <div style="background:#0f172a;border-radius:8px;padding:16px;border:1px solid #334155;">
      <h2 style="color:#f1f5f9;font-size:14px;margin:0 0 8px;">🏆 Top Performing Content</h2>
      <p style="color:#94a3b8;font-size:13px;margin:0;line-height:1.6;">${topContent}</p>
    </div>
    ` : ""}

    <p style="color:#64748b;font-size:11px;text-align:center;margin:20px 0 0;">
      Coach Lyman Content Analytics | www.coachlyman.com
    </p>
  </div>
</div>
</body>
</html>`;

    // Send email via Resend if configured
    if (resendApiKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "Coach Lyman Reports <reports@coachlyman.com>",
          to: ["info@focuseddriven.com"],
          subject: `📊 Weekly Content Report: ${startDate} to ${endDate}`,
          html: emailHtml,
        }),
      });

      if (!emailRes.ok) {
        const errText = await emailRes.text();
        console.error("Email send failed:", errText);
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        week: `${startDate} to ${endDate}`,
        totals: { views: totals.views, engagement, conversions },
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (err) {
    console.error("Weekly report error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
