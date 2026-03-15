import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, TrendingUp, ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { PerformanceDashboard } from "./PerformanceDashboard";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function TrackSection({ posts }: { posts: any[] }) {
  const [exporting, setExporting] = useState(false);

  // Fetch engagements for attribution
  const { data: engagements = [] } = useQuery({
    queryKey: ["content-engagements-track"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("content_engagements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(1000);
      if (error) throw error;
      return data;
    },
  });

  // Fetch leads for attribution
  const { data: leads = [] } = useQuery({
    queryKey: ["lead-scores-track"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lead_scores")
        .select("*")
        .order("updated_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data || [];
    },
  });

  // Fetch subscribers
  const { data: subscribers = [] } = useQuery({
    queryKey: ["subscribers-track"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_subscribers")
        .select("email, created_at, source")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return data || [];
    },
  });

  // Attribution: match content viewers with subscribers/leads
  const attribution = useMemo(() => {
    const subscriberEmails = new Set(subscribers.map(s => s.email));
    const engagedEmails = new Set(engagements.filter(e => e.email).map(e => e.email!));
    const overlap = [...engagedEmails].filter(e => subscriberEmails.has(e));

    // Content → Lead funnel
    const contentToLead = overlap.length;
    const conversionRate = engagedEmails.size > 0 ? ((contentToLead / engagedEmails.size) * 100).toFixed(1) : "0";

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

    return { contentToLead, conversionRate, topConverting, totalEngaged: engagedEmails.size };
  }, [engagements, subscribers]);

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
        p.category,
        p.seo_score,
        p.engagement_score,
        p.virality_score,
        p.word_count,
        p.published_at || "",
        `"${p.syndicated_to.join(", ")}"`,
      ]);
      const csv = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `content-performance-${new Date().toISOString().split("T")[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported!");
    } catch {
      toast.error("Export failed");
    } finally {
      setExporting(false);
    }
  };

  const trendIcon = (val: number) => {
    if (val > 70) return <ArrowUpRight className="w-3.5 h-3.5 text-green-500" />;
    if (val > 40) return <Minus className="w-3.5 h-3.5 text-amber-500" />;
    return <ArrowDownRight className="w-3.5 h-3.5 text-red-500" />;
  };

  return (
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Content Performance</h2>
              <p className="text-sm text-muted-foreground">Analytics, attribution & export</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={exporting || postMetrics.length === 0}>
              <Download className="w-4 h-4 mr-1" /> {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>

          {/* Attribution panel */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold text-primary">{attribution.totalEngaged}</p>
                <p className="text-[10px] text-muted-foreground">Identified Visitors</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold text-accent">{attribution.contentToLead}</p>
                <p className="text-[10px] text-muted-foreground">Content → Lead</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold text-green-600">{attribution.conversionRate}%</p>
                <p className="text-[10px] text-muted-foreground">Conversion Rate</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 pb-3 text-center">
                <p className="text-2xl font-bold">{leads.length}</p>
                <p className="text-[10px] text-muted-foreground">Scored Leads</p>
              </CardContent>
            </Card>
          </div>

          {/* Top converting content */}
          {attribution.topConverting.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-accent" /> Top Converting Content
                </CardTitle>
              </CardHeader>
              <CardContent>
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
            </Card>
          )}

          {/* Performance dashboard */}
          <PerformanceDashboard />

          {/* Post metrics table */}
          {postMetrics.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Post Scorecard
                </CardTitle>
              </CardHeader>
              <CardContent>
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
            </Card>
          )}
        </div>
      </div>
    </section>
  );
}
