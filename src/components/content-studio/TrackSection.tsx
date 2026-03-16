import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, FileText, TrendingUp, ArrowUpRight, ArrowDownRight, Minus, CalendarDays, Link2, BarChart3, Target, Users, Eye, ShoppingCart, ExternalLink, Zap, Edit, ChevronDown, ChevronRight, ChevronsUpDown } from "lucide-react";
import { PerformanceDashboard } from "./PerformanceDashboard";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { useAllFunnels } from "@/hooks/useFunnel";
import { formatCents } from "@/lib/funnelConfig";
type TimePeriod = "7d" | "30d" | "90d" | "all";


function getDateCutoff(period: TimePeriod): string | null {
  if (period === "all") return null;
  const d = new Date();
  d.setDate(d.getDate() - (period === "7d" ? 7 : period === "30d" ? 30 : 90));
  return d.toISOString();
}

export function TrackSection({ posts }: { posts: any[] }) {
  const { data: funnels = [] } = useAllFunnels();
  const [exporting, setExporting] = useState(false);
  const [period, setPeriod] = useState<TimePeriod>("30d");
  const [comparePeriod, setComparePeriod] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    funnels: true, utm: true, topConverting: true, performance: false, postScorecard: false,
  });
  const toggleSection = (key: string) => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));

  const cutoff = getDateCutoff(period);

  // Fetch engagements for attribution
  const { data: engagements = [] } = useQuery({
    queryKey: ["content-engagements-track", period],
    queryFn: async () => {
      let q = supabase.from("content_engagements").select("*").order("created_at", { ascending: false }).limit(1000);
      if (cutoff) q = q.gte("created_at", cutoff);
      const { data, error } = await q;
      if (error) throw error;
      return data;
    },
  });

  // Fetch leads for attribution
  const { data: leads = [] } = useQuery({
    queryKey: ["lead-scores-track"],
    queryFn: async () => {
      const { data, error } = await supabase.from("lead_scores").select("*").order("updated_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch subscribers
  const { data: subscribers = [] } = useQuery({
    queryKey: ["subscribers-track"],
    queryFn: async () => {
      const { data, error } = await supabase.from("email_subscribers").select("email, created_at, source").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch funnel leads for full attribution
  const { data: funnelLeads = [] } = useQuery({
    queryKey: ["funnel-leads-track"],
    queryFn: async () => {
      const { data, error } = await supabase.from("funnel_leads" as any).select("email, converted, created_at, utm_source, utm_medium, utm_campaign").order("created_at", { ascending: false }).limit(500);
      if (error) return [];
      return data || [];
    },
  });

  // Attribution: content → lead → sale
  const attribution = useMemo(() => {
    const subscriberEmails = new Set(subscribers.map(s => s.email));
    const engagedEmails = new Set(engagements.filter(e => e.email).map(e => e.email!));
    const overlap = [...engagedEmails].filter(e => subscriberEmails.has(e));
    const contentToLead = overlap.length;
    const conversionRate = engagedEmails.size > 0 ? ((contentToLead / engagedEmails.size) * 100).toFixed(1) : "0";

    // Content → Sale (via funnel leads)
    const convertedEmails = new Set((funnelLeads as any[]).filter((l: any) => l.converted).map((l: any) => l.email));
    const contentToSale = [...engagedEmails].filter(e => convertedEmails.has(e)).length;

    // Top converting content
    const contentConversions: Record<string, { title: string; conversions: number }> = {};
    engagements.forEach(e => {
      if (e.email && subscriberEmails.has(e.email)) {
        const key = e.content_id;
        if (!contentConversions[key]) contentConversions[key] = { title: e.content_title || e.content_id, conversions: 0 };
        contentConversions[key].conversions++;
      }
    });
    const topConverting = Object.values(contentConversions).sort((a, b) => b.conversions - a.conversions).slice(0, 5);

    // UTM source breakdown
    const utmBreakdown: Record<string, { views: number; leads: number; conversions: number }> = {};
    (funnelLeads as any[]).forEach((l: any) => {
      const src = l.utm_source || "direct";
      if (!utmBreakdown[src]) utmBreakdown[src] = { views: 0, leads: 1, conversions: l.converted ? 1 : 0 };
      else { utmBreakdown[src].leads++; if (l.converted) utmBreakdown[src].conversions++; }
    });
    engagements.forEach(e => {
      const meta = e.metadata_json as any;
      const src = meta?.utm_source || "organic";
      if (!utmBreakdown[src]) utmBreakdown[src] = { views: 1, leads: 0, conversions: 0 };
      else utmBreakdown[src].views++;
    });

    return { contentToLead, contentToSale, conversionRate, topConverting, totalEngaged: engagedEmails.size, utmBreakdown };
  }, [engagements, subscribers, funnelLeads]);

  // Period comparison
  const previousPeriodStats = useMemo(() => {
    if (!comparePeriod) return null;
    const days = period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : 365;
    const prevEnd = new Date();
    prevEnd.setDate(prevEnd.getDate() - days);
    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - days);
    
    const prevEngagements = engagements.filter(e => {
      const d = new Date(e.created_at);
      return d >= prevStart && d <= prevEnd;
    });
    return {
      views: prevEngagements.length,
      current: engagements.length,
      change: engagements.length > 0 && prevEngagements.length > 0
        ? (((engagements.length - prevEngagements.length) / prevEngagements.length) * 100).toFixed(1)
        : null,
    };
  }, [comparePeriod, period, engagements]);

  // Post performance summary
  const postMetrics = useMemo(() => {
    return posts
      .filter(p => p.status === "published")
      .map(p => ({
        title: p.title,
        slug: p.slug,
        seo_score: p.seo_score || 0,
        engagement_score: p.engagement_score || 0,
        virality_score: p.virality_score || 0,
        word_count: p.word_count || 0,
        category: p.category,
        published_at: p.published_at,
        syndicated_to: (p.syndicated_to as string[]) || [],
      }))
      .slice(0, 50);
  }, [posts]);

  // CSV export
  const handleExportCSV = () => {
    setExporting(true);
    try {
      const headers = ["Title", "Category", "SEO Score", "Engagement", "Virality", "Words", "Published", "Syndicated To"];
      const rows = postMetrics.map(p => [
        `"${p.title.replace(/"/g, '""')}"`,
        p.category, p.seo_score, p.engagement_score, p.virality_score, p.word_count,
        p.published_at || "", `"${p.syndicated_to.join(", ")}"`,
      ]);
      const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url;
      a.download = `content-performance-${period}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      toast.success("CSV exported!");
    } catch { toast.error("Export failed"); } finally { setExporting(false); }
  };

  // PDF-style report export (rich CSV with attribution)
  const handleExportFullReport = () => {
    try {
      const lines = [
        `Content Performance Report - ${new Date().toLocaleDateString()}`,
        `Period: ${period === "all" ? "All Time" : `Last ${period.replace("d", " days")}`}`,
        "",
        "ATTRIBUTION FUNNEL",
        `Identified Visitors,${attribution.totalEngaged}`,
        `Content → Lead,${attribution.contentToLead}`,
        `Content → Sale,${attribution.contentToSale}`,
        `Conversion Rate,${attribution.conversionRate}%`,
        "",
        "UTM SOURCE BREAKDOWN",
        "Source,Views,Leads,Conversions",
        ...Object.entries(attribution.utmBreakdown).map(([src, v]) => `${src},${v.views},${v.leads},${v.conversions}`),
        "",
        "TOP CONVERTING CONTENT",
        "Title,Conversions",
        ...attribution.topConverting.map(c => `"${c.title.replace(/"/g, '""')}",${c.conversions}`),
        "",
        "POST SCORECARD",
        "Title,Category,SEO,Engagement,Virality,Words,Published,Platforms",
        ...postMetrics.map(p => `"${p.title.replace(/"/g, '""')}",${p.category},${p.seo_score},${p.engagement_score},${p.virality_score},${p.word_count},${p.published_at || ""},${p.syndicated_to.length}`),
      ];
      const csv = lines.join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url;
      a.download = `full-content-report-${period}-${new Date().toISOString().split("T")[0]}.csv`;
      a.click(); URL.revokeObjectURL(url);
      toast.success("Full report exported!");
    } catch { toast.error("Export failed"); }
  };

  const trendIcon = (val: number) => {
    if (val > 70) return <ArrowUpRight className="w-3.5 h-3.5 text-green-500 inline" />;
    if (val > 40) return <Minus className="w-3.5 h-3.5 text-amber-500 inline" />;
    return <ArrowDownRight className="w-3.5 h-3.5 text-red-500 inline" />;
  };

  return (
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-xl font-bold">Content Performance</h2>
              <p className="text-sm text-muted-foreground">Attribution, UTM tracking, benchmarks & export</p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={period} onValueChange={(v) => setPeriod(v as TimePeriod)}>
                <SelectTrigger className="h-8 w-28 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
              <Button variant={comparePeriod ? "default" : "outline"} size="sm" className="text-xs h-8" onClick={() => setComparePeriod(!comparePeriod)}>
                <CalendarDays className="w-3 h-3 mr-1" /> Compare
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={exporting || postMetrics.length === 0} className="text-xs h-8">
                <Download className="w-3 h-3 mr-1" /> CSV
              </Button>
              <Button variant="outline" size="sm" onClick={handleExportFullReport} className="text-xs h-8">
                <FileText className="w-3 h-3 mr-1" /> Full Report
              </Button>
            </div>
          </div>

          {/* Attribution funnel */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: "Identified Visitors", value: attribution.totalEngaged, icon: Eye, color: "text-primary" },
              { label: "Content → Lead", value: attribution.contentToLead, icon: Users, color: "text-accent" },
              { label: "Content → Sale", value: attribution.contentToSale, icon: ShoppingCart, color: "text-green-600" },
              { label: "Conversion Rate", value: `${attribution.conversionRate}%`, icon: Target, color: "text-amber-600" },
              { label: "Scored Leads", value: leads.length, icon: BarChart3, color: "text-secondary" },
            ].map(m => (
              <Card key={m.label}>
                <CardContent className="pt-4 pb-3 text-center">
                  <m.icon className={`w-4 h-4 mx-auto mb-1 ${m.color}`} />
                  <p className="text-2xl font-bold">{m.value}</p>
                  <p className="text-[10px] text-muted-foreground">{m.label}</p>
                  {comparePeriod && previousPeriodStats?.change && m.label === "Identified Visitors" && (
                    <Badge variant="outline" className={`text-[9px] mt-1 ${Number(previousPeriodStats.change) > 0 ? "text-green-600 border-green-500/30" : "text-red-600 border-red-500/30"}`}>
                      {Number(previousPeriodStats.change) > 0 ? "+" : ""}{previousPeriodStats.change}% vs prev
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Expand / Collapse All */}
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              className="text-xs h-7 gap-1"
              onClick={() => {
                const allKeys = ["funnels", "utm", "topConverting", "performance", "postScorecard"];
                const allOpen = allKeys.every(k => openSections[k]);
                const next: Record<string, boolean> = {};
                allKeys.forEach(k => next[k] = !allOpen);
                setOpenSections(next);
              }}
            >
              <ChevronsUpDown className="w-3.5 h-3.5" />
              {["funnels", "utm", "topConverting", "performance", "postScorecard"].every(k => openSections[k]) ? "Collapse All" : "Expand All"}
            </Button>
          </div>

          {/* Sales Funnels Accordion */}
          {funnels && funnels.length > 0 && (
            <Card>
              <CardHeader className="pb-0 cursor-pointer select-none" onClick={() => toggleSection("funnels")}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {openSections.funnels ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Zap className="w-4 h-4 text-accent" /> Sales Funnels
                    </CardTitle>
                    <Badge variant="outline" className="text-[9px]">{funnels.length}</Badge>
                  </div>
                  <Link to="/admin/funnels" onClick={e => e.stopPropagation()}>
                    <Button variant="outline" size="sm" className="text-xs h-7">
                      <Edit className="w-3 h-3 mr-1" /> Manage All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              {openSections.funnels && (
                <CardContent className="pt-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {funnels.map((f: any) => (
                      <div key={f.id} className={`group relative p-3 rounded-lg border transition-all hover:shadow-md ${f.is_active ? 'bg-muted/30 border-border hover:border-primary/40' : 'bg-muted/10 border-border/50 opacity-60'}`}>
                        <div className="flex items-center justify-between mb-1.5">
                          <h4 className="text-xs font-bold truncate flex-1">{f.name}</h4>
                          <div className="flex items-center gap-1.5 shrink-0 ml-2">
                            <Badge variant="outline" className="text-[9px] px-1.5 py-0">{f.pillar}</Badge>
                            {f.is_active ? (
                              <Badge className="text-[9px] px-1.5 py-0 bg-green-600/20 text-green-700 border-green-500/30">Live</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-[9px] px-1.5 py-0">Off</Badge>
                            )}
                          </div>
                        </div>
                        <p className="text-[10px] text-muted-foreground mb-2 truncate">{f.main_product_name} — {formatCents(f.main_price_cents)}</p>
                        {(f.otm_product_name || (f.downsell_enabled && f.downsell_product_name)) && (
                          <div className="flex items-center gap-2 mb-2">
                            {f.otm_product_name && <span className="text-[9px] text-muted-foreground">+OTM {formatCents(f.otm_price_cents)}</span>}
                            {f.downsell_enabled && f.downsell_product_name && <span className="text-[9px] text-muted-foreground">+DS {formatCents(f.downsell_price_cents)}</span>}
                          </div>
                        )}
                        <div className="flex items-center gap-1.5">
                          <a href={`/funnel/${f.slug}`} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm" className="h-6 text-[10px] px-2">
                              <ExternalLink className="w-3 h-3 mr-1" /> Live
                            </Button>
                          </a>
                          <a href={`/funnel/${f.slug}?test=1`} target="_blank" rel="noopener noreferrer">
                            <Button variant="ghost" size="sm" className="h-6 text-[10px] px-2">
                              🧪 Test
                            </Button>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* UTM Source Accordion */}
          {Object.keys(attribution.utmBreakdown).length > 0 && (
            <Card>
              <CardHeader className="pb-0 cursor-pointer select-none" onClick={() => toggleSection("utm")}>
                <div className="flex items-center gap-2">
                  {openSections.utm ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Link2 className="w-4 h-4 text-primary" /> UTM Source Attribution
                  </CardTitle>
                  <Badge variant="outline" className="text-[9px]">{Object.keys(attribution.utmBreakdown).length}</Badge>
                </div>
              </CardHeader>
              {openSections.utm && (
                <CardContent className="pt-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b text-muted-foreground">
                          <th className="text-left py-2 pr-4 font-medium">Source</th>
                          <th className="text-center py-2 px-2 font-medium">Views</th>
                          <th className="text-center py-2 px-2 font-medium">Leads</th>
                          <th className="text-center py-2 px-2 font-medium">Conversions</th>
                          <th className="text-center py-2 px-2 font-medium">Conv. Rate</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(attribution.utmBreakdown)
                          .sort((a, b) => b[1].leads - a[1].leads)
                          .slice(0, 10)
                          .map(([src, v]) => (
                            <tr key={src} className="border-b border-muted/30 hover:bg-muted/10">
                              <td className="py-2 pr-4 font-medium">{src}</td>
                              <td className="text-center py-2 px-2">{v.views}</td>
                              <td className="text-center py-2 px-2">{v.leads}</td>
                              <td className="text-center py-2 px-2">{v.conversions}</td>
                              <td className="text-center py-2 px-2">
                                {v.leads > 0 ? ((v.conversions / v.leads) * 100).toFixed(0) : 0}%
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* Top Converting Content Accordion */}
          {attribution.topConverting.length > 0 && (
            <Card>
              <CardHeader className="pb-0 cursor-pointer select-none" onClick={() => toggleSection("topConverting")}>
                <div className="flex items-center gap-2">
                  {openSections.topConverting ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent" /> Top Converting Content
                  </CardTitle>
                  <Badge variant="outline" className="text-[9px]">{attribution.topConverting.length}</Badge>
                </div>
              </CardHeader>
              {openSections.topConverting && (
                <CardContent className="pt-3">
                  <div className="space-y-1.5">
                    {attribution.topConverting.map((item, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded hover:bg-muted/30">
                        <span className="text-xs font-bold text-muted-foreground w-5">{i + 1}</span>
                        <p className="text-xs font-medium flex-1 truncate">{item.title}</p>
                        <Badge variant="outline" className="text-[10px]">{item.conversions} conversions</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              )}
            </Card>
          )}

          {/* Performance Dashboard Accordion */}
          <Card>
            <CardHeader className="pb-0 cursor-pointer select-none" onClick={() => toggleSection("performance")}>
              <div className="flex items-center gap-2">
                {openSections.performance ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" /> Engagement Analytics
                </CardTitle>
              </div>
            </CardHeader>
            {openSections.performance && (
              <CardContent className="pt-3">
                <PerformanceDashboard />
              </CardContent>
            )}
          </Card>

          {/* Post Scorecard Accordion */}
          {postMetrics.length > 0 && (
            <Card>
              <CardHeader className="pb-0 cursor-pointer select-none" onClick={() => toggleSection("postScorecard")}>
                <div className="flex items-center gap-2">
                  {openSections.postScorecard ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                  <CardTitle className="text-sm flex items-center gap-2">
                    <FileText className="w-4 h-4" /> Post Scorecard
                  </CardTitle>
                  <Badge variant="outline" className="text-[9px]">{postMetrics.length}</Badge>
                </div>
              </CardHeader>
              {openSections.postScorecard && (
                <CardContent className="pt-3">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b text-muted-foreground">
                          <th className="text-left py-2 pr-4 font-medium">Title</th>
                          <th className="text-center py-2 px-2 font-medium">SEO</th>
                          <th className="text-center py-2 px-2 font-medium">Engagement</th>
                          <th className="text-center py-2 px-2 font-medium">Virality</th>
                          <th className="text-center py-2 px-2 font-medium">Words</th>
                          <th className="text-center py-2 px-2 font-medium">Platforms</th>
                        </tr>
                      </thead>
                      <tbody>
                        {postMetrics.slice(0, 15).map((p, i) => (
                          <tr key={i} className="border-b border-muted/30 hover:bg-muted/10">
                            <td className="py-2 pr-4 max-w-[200px] truncate font-medium">{p.title}</td>
                            <td className="text-center py-2 px-2">{trendIcon(p.seo_score)} {p.seo_score}</td>
                            <td className="text-center py-2 px-2">{trendIcon(p.engagement_score)} {p.engagement_score}</td>
                            <td className="text-center py-2 px-2">{trendIcon(p.virality_score)} {p.virality_score}</td>
                            <td className="text-center py-2 px-2">{p.word_count.toLocaleString()}</td>
                            <td className="text-center py-2 px-2">{p.syndicated_to.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              )}
            </Card>
          )}


        </div>
      </div>
    </section>
  );
}
