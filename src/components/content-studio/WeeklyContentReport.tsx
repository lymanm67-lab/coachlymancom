import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Eye, ThumbsUp, Search, TrendingUp, ArrowUp, ArrowDown, Minus, BarChart3, Globe2, FileText, Share2, Download, Mail, Users, MousePointer, Target } from "lucide-react";
import { format, subWeeks, startOfWeek, endOfWeek, subDays } from "date-fns";

function getWeekOptions() {
  const weeks = [];
  for (let i = 0; i < 12; i++) {
    const start = startOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
    const end = endOfWeek(subWeeks(new Date(), i), { weekStartsOn: 1 });
    weeks.push({
      label: `${format(start, "MMM d")} - ${format(end, "MMM d, yyyy")}`,
      start: format(start, "yyyy-MM-dd"),
      end: format(end, "yyyy-MM-dd"),
    });
  }
  return weeks;
}

interface PerformanceRow {
  content_type: string;
  title: string | null;
  pillar: string | null;
  platform: string | null;
  views: number;
  unique_visitors: number;
  likes: number;
  shares: number;
  comments: number;
  click_through_rate: number;
  search_impressions: number;
  search_clicks: number;
  avg_position: number;
  target_keyword: string | null;
  email_signups: number;
  funnel_entries: number;
  app_downloads: number;
  revenue_cents: number;
}

export function WeeklyContentReport() {
  const weekOptions = getWeekOptions();
  const [selectedWeek, setSelectedWeek] = useState(weekOptions[0].start);

  const selected = weekOptions.find((w) => w.start === selectedWeek) || weekOptions[0];

  const { data: performance = [], isLoading } = useQuery({
    queryKey: ["weekly-content-report", selected.start, selected.end],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_performance")
        .select("*")
        .gte("date", selected.start)
        .lte("date", selected.end)
        .order("views", { ascending: false });
      if (error) throw error;
      return (data || []) as PerformanceRow[];
    },
  });

  const { data: prevPerformance = [] } = useQuery({
    queryKey: ["weekly-content-report-prev", selected.start],
    queryFn: async () => {
      const prevStart = format(subDays(new Date(selected.start), 7), "yyyy-MM-dd");
      const prevEnd = format(subDays(new Date(selected.start), 1), "yyyy-MM-dd");
      const { data, error } = await supabase
        .from("content_performance")
        .select("views, likes, shares, comments, search_impressions, email_signups, funnel_entries, app_downloads")
        .gte("date", prevStart)
        .lte("date", prevEnd);
      if (error) throw error;
      return (data || []) as Partial<PerformanceRow>[];
    },
  });

  // Aggregate current week
  const totals = performance.reduce(
    (acc, r) => ({
      views: acc.views + (r.views || 0),
      uniqueVisitors: acc.uniqueVisitors + (r.unique_visitors || 0),
      likes: acc.likes + (r.likes || 0),
      shares: acc.shares + (r.shares || 0),
      comments: acc.comments + (r.comments || 0),
      searchImpressions: acc.searchImpressions + (r.search_impressions || 0),
      searchClicks: acc.searchClicks + (r.search_clicks || 0),
      emailSignups: acc.emailSignups + (r.email_signups || 0),
      funnelEntries: acc.funnelEntries + (r.funnel_entries || 0),
      appDownloads: acc.appDownloads + (r.app_downloads || 0),
      revenueCents: acc.revenueCents + (r.revenue_cents || 0),
    }),
    { views: 0, uniqueVisitors: 0, likes: 0, shares: 0, comments: 0, searchImpressions: 0, searchClicks: 0, emailSignups: 0, funnelEntries: 0, appDownloads: 0, revenueCents: 0 }
  );

  const prevTotals = prevPerformance.reduce<{ views: number; likes: number; shares: number; comments: number; searchImpressions: number; emailSignups: number; funnelEntries: number; appDownloads: number }>(
    (acc, r) => ({
      views: acc.views + (r.views || 0),
      likes: acc.likes + (r.likes || 0),
      shares: acc.shares + (r.shares || 0),
      comments: acc.comments + (r.comments || 0),
      searchImpressions: acc.searchImpressions + (r.search_impressions || 0),
      emailSignups: acc.emailSignups + (r.email_signups || 0),
      funnelEntries: acc.funnelEntries + (r.funnel_entries || 0),
      appDownloads: acc.appDownloads + (r.app_downloads || 0),
    }),
    { views: 0, likes: 0, shares: 0, comments: 0, searchImpressions: 0, emailSignups: 0, funnelEntries: 0, appDownloads: 0 }
  );

  const totalEngagement = totals.likes + totals.shares + totals.comments;
  const prevTotalEngagement = prevTotals.likes + prevTotals.shares + prevTotals.comments;
  const totalConversions = totals.emailSignups + totals.funnelEntries + totals.appDownloads;
  const prevTotalConversions = prevTotals.emailSignups + prevTotals.funnelEntries + prevTotals.appDownloads;

  function pctChange(current: number, previous: number) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  }

  function TrendBadge({ current, previous }: { current: number; previous: number }) {
    const pct = pctChange(current, previous);
    if (pct > 0) return <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]"><ArrowUp className="w-3 h-3 mr-0.5" />+{pct}%</Badge>;
    if (pct < 0) return <Badge className="bg-red-500/20 text-red-400 border-red-500/30 text-[10px]"><ArrowDown className="w-3 h-3 mr-0.5" />{pct}%</Badge>;
    return <Badge className="bg-muted text-muted-foreground text-[10px]"><Minus className="w-3 h-3 mr-0.5" />0%</Badge>;
  }

  const blogPosts = performance.filter((r) => r.content_type === "blog");
  const socialPosts = performance.filter((r) => r.content_type === "social");

  const pillarBreakdown = performance.reduce((acc, r) => {
    const pillar = r.pillar || "general";
    if (!acc[pillar]) acc[pillar] = { views: 0, engagement: 0, conversions: 0 };
    acc[pillar].views += r.views || 0;
    acc[pillar].engagement += (r.likes || 0) + (r.shares || 0) + (r.comments || 0);
    acc[pillar].conversions += (r.email_signups || 0) + (r.funnel_entries || 0);
    return acc;
  }, {} as Record<string, { views: number; engagement: number; conversions: number }>);

  const pillarColors: Record<string, string> = {
    "sacred-greeks": "text-amber-400",
    "dodd-compliance": "text-blue-400",
    leadership: "text-emerald-400",
    "hr-management": "text-purple-400",
    finance: "text-yellow-400",
    general: "text-sky-400",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-green-400" />
            Weekly Content Report
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Blog & social post performance across all pillars
          </p>
        </div>
        <Select value={selectedWeek} onValueChange={setSelectedWeek}>
          <SelectTrigger className="w-[260px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {weekOptions.map((w) => (
              <SelectItem key={w.start} value={w.start}>
                {w.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Views", value: totals.views.toLocaleString(), icon: Eye, prev: prevTotals.views, current: totals.views, color: "text-blue-400" },
          { label: "Engagement", value: totalEngagement.toLocaleString(), icon: ThumbsUp, prev: prevTotalEngagement, current: totalEngagement, color: "text-pink-400" },
          { label: "SEO Impressions", value: totals.searchImpressions.toLocaleString(), icon: Search, prev: prevTotals.searchImpressions, current: totals.searchImpressions, color: "text-green-400" },
          { label: "Conversions", value: totalConversions.toLocaleString(), icon: TrendingUp, prev: prevTotalConversions, current: totalConversions, color: "text-amber-400" },
        ].map((stat) => (
          <Card key={stat.label} className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <TrendBadge current={stat.current} previous={stat.prev} />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Metrics Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Views & Traffic */}
        <Card className="border-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Eye className="w-4 h-4 text-blue-400" /> Views & Traffic
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Page Views</span><span className="font-semibold">{totals.views.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Unique Visitors</span><span className="font-semibold">{totals.uniqueVisitors.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Blog Posts</span><span className="font-semibold">{blogPosts.length}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Social Posts</span><span className="font-semibold">{socialPosts.length}</span></div>
          </CardContent>
        </Card>

        {/* Engagement */}
        <Card className="border-pink-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <ThumbsUp className="w-4 h-4 text-pink-400" /> Engagement
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Likes</span><span className="font-semibold">{totals.likes.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Shares</span><span className="font-semibold">{totals.shares.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Comments</span><span className="font-semibold">{totals.comments.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Total Engagement</span><span className="font-semibold text-pink-400">{totalEngagement.toLocaleString()}</span></div>
          </CardContent>
        </Card>

        {/* SEO Rankings */}
        <Card className="border-green-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Search className="w-4 h-4 text-green-400" /> SEO Rankings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Search Impressions</span><span className="font-semibold">{totals.searchImpressions.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Search Clicks</span><span className="font-semibold">{totals.searchClicks.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">CTR</span><span className="font-semibold">{totals.searchImpressions > 0 ? ((totals.searchClicks / totals.searchImpressions) * 100).toFixed(1) : "0"}%</span></div>
            {blogPosts.filter((p) => p.target_keyword).slice(0, 3).map((p) => (
              <div key={p.target_keyword} className="flex justify-between text-xs">
                <span className="text-muted-foreground truncate max-w-[60%]">"{p.target_keyword}"</span>
                <Badge variant="outline" className="text-[10px]">Pos {p.avg_position || "---"}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Conversions */}
        <Card className="border-amber-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Target className="w-4 h-4 text-amber-400" /> Conversions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Email Signups</span><span className="font-semibold">{totals.emailSignups.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Funnel Entries</span><span className="font-semibold">{totals.funnelEntries.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">App Downloads</span><span className="font-semibold">{totals.appDownloads.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Revenue</span><span className="font-semibold text-amber-400">${(totals.revenueCents / 100).toFixed(2)}</span></div>
          </CardContent>
        </Card>
      </div>

      {/* Pillar Breakdown */}
      {Object.keys(pillarBreakdown).length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Performance by Pillar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Object.entries(pillarBreakdown)
                .sort((a, b) => b[1].views - a[1].views)
                .map(([pillar, data]) => (
                  <div key={pillar} className="p-3 rounded-lg bg-muted/30 border border-border/30">
                    <p className={`text-sm font-semibold capitalize ${pillarColors[pillar] || "text-foreground"}`}>
                      {pillar.replace(/-/g, " ")}
                    </p>
                    <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                      <div className="flex justify-between"><span>Views</span><span className="font-medium text-foreground">{data.views.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Engagement</span><span className="font-medium text-foreground">{data.engagement.toLocaleString()}</span></div>
                      <div className="flex justify-between"><span>Conversions</span><span className="font-medium text-foreground">{data.conversions.toLocaleString()}</span></div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Performing Content Table */}
      <Card className="border-border/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Top Performing Content</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Loading...</p>
          ) : performance.length === 0 ? (
            <div className="text-center py-8 space-y-2">
              <BarChart3 className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-sm text-muted-foreground">No performance data for this week yet.</p>
              <p className="text-xs text-muted-foreground">Data populates automatically as blog posts and social posts are published and tracked.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50 text-muted-foreground text-xs">
                    <th className="text-left py-2 pr-3">Content</th>
                    <th className="text-left py-2 pr-2">Type</th>
                    <th className="text-left py-2 pr-2">Pillar</th>
                    <th className="text-right py-2 pr-2">Views</th>
                    <th className="text-right py-2 pr-2">Engagement</th>
                    <th className="text-right py-2">Conversions</th>
                  </tr>
                </thead>
                <tbody>
                  {performance.slice(0, 15).map((row, i) => (
                    <tr key={i} className="border-b border-border/20 hover:bg-muted/20">
                      <td className="py-2 pr-3 max-w-[200px] truncate font-medium">{row.title || "Untitled"}</td>
                      <td className="py-2 pr-2">
                        <Badge variant="outline" className="text-[10px]">
                          {row.content_type === "blog" ? <FileText className="w-3 h-3 mr-1" /> : <Globe2 className="w-3 h-3 mr-1" />}
                          {row.content_type}
                        </Badge>
                      </td>
                      <td className={`py-2 pr-2 text-xs capitalize ${pillarColors[row.pillar || "general"] || ""}`}>{(row.pillar || "general").replace(/-/g, " ")}</td>
                      <td className="py-2 pr-2 text-right">{(row.views || 0).toLocaleString()}</td>
                      <td className="py-2 pr-2 text-right">{((row.likes || 0) + (row.shares || 0) + (row.comments || 0)).toLocaleString()}</td>
                      <td className="py-2 text-right">{((row.email_signups || 0) + (row.funnel_entries || 0)).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
