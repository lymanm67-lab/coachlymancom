import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { motion } from "framer-motion";
import { fadeUp, staggerContainer } from "@/lib/motion";
import {
  BarChart3, Users, Target, TrendingUp, Mail, Zap,
  ArrowUpRight, ArrowDownRight, Calendar, Filter, RefreshCw, Loader2,
  Plus, Trash2, Eye, EyeOff, Settings
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

type TimeRange = "7d" | "30d" | "90d" | "all";

interface Stats {
  totalLeads: number;
  assessmentCompletions: number;
  webinarRegistrations: number;
  applications: number;
  funnelLeads: number;
  conversions: number;
  subscribers: number;
  topSources: { source: string; count: number }[];
  topSegments: { segment: string; count: number }[];
  recentLeads: { email: string; source: string; created_at: string; score?: number }[];
  leadScores: { email: string; score: number; signals: Record<string, boolean> }[];
}

const PIXEL_TYPES = [
  { value: "gtm", label: "Google Tag Manager", placeholder: "GTM-XXXXXXX" },
  { value: "google_analytics", label: "Google Analytics (GA4)", placeholder: "G-XXXXXXXXXX" },
  { value: "meta_pixel", label: "Meta (Facebook) Pixel", placeholder: "123456789012345" },
  { value: "linkedin_insight", label: "LinkedIn Insight Tag", placeholder: "1234567" },
];

interface TrackingPixel {
  id: string;
  pixel_type: string;
  pixel_id: string;
  is_active: boolean;
}

const MarketingAnalytics = () => {
  const [range, setRange] = useState<TimeRange>("30d");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [scoring, setScoring] = useState(false);

  // Pixel management state
  const [pixels, setPixels] = useState<TrackingPixel[]>([]);
  const [pixelDialogOpen, setPixelDialogOpen] = useState(false);
  const [newPixelType, setNewPixelType] = useState("gtm");
  const [newPixelId, setNewPixelId] = useState("");
  const [pixelsLoading, setPixelsLoading] = useState(false);

  const fetchPixels = async () => {
    const { data } = await supabase.from("tracking_config" as any).select("*").order("created_at", { ascending: false });
    setPixels((data || []) as unknown as TrackingPixel[]);
  };

  const addPixel = async () => {
    if (!newPixelId.trim()) return;
    setPixelsLoading(true);
    const { error } = await (supabase.from("tracking_config" as any) as any).insert({
      pixel_type: newPixelType,
      pixel_id: newPixelId.trim(),
      is_active: true,
    });
    if (error) {
      toast({ title: "Error adding pixel", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Pixel added!", description: "It will be active on your next page load." });
      setNewPixelId("");
      setPixelDialogOpen(false);
      fetchPixels();
    }
    setPixelsLoading(false);
  };

  const togglePixel = async (id: string, currentActive: boolean) => {
    await (supabase.from("tracking_config" as any) as any).update({ is_active: !currentActive }).eq("id", id);
    fetchPixels();
  };

  const deletePixel = async (id: string) => {
    await (supabase.from("tracking_config" as any) as any).delete().eq("id", id);
    toast({ title: "Pixel removed" });
    fetchPixels();
  };

  useEffect(() => { fetchPixels(); }, []);

  const getRangeDate = (r: TimeRange) => {
    if (r === "all") return "2020-01-01";
    const d = new Date();
    d.setDate(d.getDate() - (r === "7d" ? 7 : r === "30d" ? 30 : 90));
    return d.toISOString();
  };

  const fetchStats = async () => {
    setLoading(true);
    const since = getRangeDate(range);
    try {
      const [
        { count: totalLeads },
        { count: assessments },
        { count: webinars },
        { count: apps },
        { data: funnelData },
        { count: subs },
        { data: sourceData },
        { data: segmentData },
        { data: recentData },
        { data: scoreData },
      ] = await Promise.all([
        supabase.from("funnel_leads").select("*", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("compliance_scorecard_results").select("*", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("webinar_registrations").select("*", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("consulting_applications").select("*", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("funnel_leads").select("converted").gte("created_at", since),
        supabase.from("email_subscribers").select("*", { count: "exact", head: true }).gte("created_at", since),
        supabase.from("funnel_leads").select("source_page").gte("created_at", since).not("source_page", "is", null).limit(500),
        supabase.from("funnel_leads").select("audience_segment").gte("created_at", since).not("audience_segment", "is", null).limit(500),
        supabase.from("funnel_leads").select("email, source_page, created_at").gte("created_at", since).order("created_at", { ascending: false }).limit(20),
        supabase.from("lead_scores" as any).select("email, score, signals").order("score", { ascending: false }).limit(20),
      ]);

      // Aggregate sources
      const sourceCounts: Record<string, number> = {};
      (sourceData || []).forEach((r: any) => {
        const s = r.source_page || "unknown";
        sourceCounts[s] = (sourceCounts[s] || 0) + 1;
      });
      const topSources = Object.entries(sourceCounts)
        .map(([source, count]) => ({ source, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      // Aggregate segments
      const segCounts: Record<string, number> = {};
      (segmentData || []).forEach((r: any) => {
        const s = r.audience_segment || "unknown";
        segCounts[s] = (segCounts[s] || 0) + 1;
      });
      const topSegments = Object.entries(segCounts)
        .map(([segment, count]) => ({ segment, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const conversions = (funnelData || []).filter((r: any) => r.converted).length;

      setStats({
        totalLeads: totalLeads || 0,
        assessmentCompletions: assessments || 0,
        webinarRegistrations: webinars || 0,
        applications: apps || 0,
        funnelLeads: totalLeads || 0,
        conversions,
        subscribers: subs || 0,
        topSources,
        topSegments,
        recentLeads: (recentData || []).map((r: any) => ({
          email: r.email,
          source: r.source_page || "direct",
          created_at: r.created_at,
        })),
        leadScores: (scoreData || []).map((r: any) => ({
          email: r.email,
          score: r.score,
          signals: r.signals || {},
        })),
      });
    } catch (err: any) {
      toast({ title: "Failed to load analytics", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStats(); }, [range]);

  const handleRefreshScores = async () => {
    setScoring(true);
    try {
      // Get all unique emails from funnel_leads
      const { data: leads } = await supabase.from("funnel_leads").select("email").limit(500);
      const emails = [...new Set((leads || []).map((l: any) => l.email))];
      // Score each (batched in parallel)
      const batch = emails.slice(0, 100);
      await Promise.all(
        batch.map((email) =>
          supabase.rpc("compute_lead_score", { p_email: email })
        )
      );
      toast({ title: "Lead scores refreshed", description: `Scored ${batch.length} leads` });
      fetchStats();
    } catch (err: any) {
      toast({ title: "Scoring failed", description: err.message, variant: "destructive" });
    } finally {
      setScoring(false);
    }
  };

  const conversionRate = stats && stats.totalLeads > 0
    ? Math.round((stats.conversions / stats.totalLeads) * 100)
    : 0;

  const statCards = stats ? [
    { label: "Total Leads", value: stats.totalLeads, icon: Users, color: "text-accent" },
    { label: "Assessments", value: stats.assessmentCompletions, icon: Target, color: "text-secondary" },
    { label: "Webinar Signups", value: stats.webinarRegistrations, icon: Calendar, color: "text-blue-500" },
    { label: "Applications", value: stats.applications, icon: Zap, color: "text-amber-500" },
    { label: "Conversions", value: stats.conversions, icon: TrendingUp, color: "text-emerald-500" },
    { label: "Subscribers", value: stats.subscribers, icon: Mail, color: "text-purple-500" },
  ] : [];

  return (
    <>
      <Helmet>
        <title>Marketing Analytics | Coach Lyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-heading text-2xl font-bold flex items-center gap-2">
              <BarChart3 className="w-6 h-6 text-accent" />
              Marketing Analytics
            </h1>
            <p className="text-sm text-muted-foreground">Track leads, conversions, and funnel performance</p>
          </div>
          <div className="flex items-center gap-2">
            {(["7d", "30d", "90d", "all"] as TimeRange[]).map((r) => (
              <Button
                key={r}
                size="sm"
                variant={range === r ? "default" : "outline"}
                onClick={() => setRange(r)}
                className="text-xs"
              >
                {r === "all" ? "All Time" : r}
              </Button>
            ))}
            <Button size="sm" variant="outline" onClick={handleRefreshScores} disabled={scoring}>
              {scoring ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
            </Button>
          </div>
        </div>

        {/* Tracking Pixels Section */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Tracking Pixels
              </CardTitle>
              <Dialog open={pixelDialogOpen} onOpenChange={setPixelDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1">
                    <Plus className="w-4 h-4" /> Add Pixel
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Tracking Pixel</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div>
                      <Label>Pixel Type</Label>
                      <Select value={newPixelType} onValueChange={setNewPixelType}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {PIXEL_TYPES.map(pt => (
                            <SelectItem key={pt.value} value={pt.value}>{pt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Pixel ID</Label>
                      <Input
                        value={newPixelId}
                        onChange={e => setNewPixelId(e.target.value)}
                        placeholder={PIXEL_TYPES.find(p => p.value === newPixelType)?.placeholder}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {newPixelType === "gtm" && "Find this in your Google Tag Manager account → Admin → Container ID"}
                        {newPixelType === "google_analytics" && "Find this in Google Analytics → Admin → Data Streams → Measurement ID"}
                        {newPixelType === "meta_pixel" && "Find this in Meta Events Manager → Data Sources → Pixel ID"}
                        {newPixelType === "linkedin_insight" && "Find this in LinkedIn Campaign Manager → Analyze → Insight Tag"}
                      </p>
                    </div>
                    <Button onClick={addPixel} disabled={!newPixelId.trim() || pixelsLoading} className="w-full">
                      {pixelsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Add Pixel
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {pixels.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No tracking pixels configured yet. Click "Add Pixel" to add your Google Tag Manager, GA4, Meta, or LinkedIn pixel.
              </p>
            ) : (
              <div className="space-y-2">
                {pixels.map(pixel => {
                  const typeInfo = PIXEL_TYPES.find(p => p.value === pixel.pixel_type);
                  return (
                    <div key={pixel.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                      <div className="flex items-center gap-3">
                        <Badge variant={pixel.is_active ? "default" : "outline"} className="text-xs">
                          {pixel.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <div>
                          <p className="text-sm font-medium">{typeInfo?.label || pixel.pixel_type}</p>
                          <p className="text-xs text-muted-foreground font-mono">{pixel.pixel_id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => togglePixel(pixel.id, pixel.is_active)}
                          title={pixel.is_active ? "Deactivate" : "Activate"}
                        >
                          {pixel.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deletePixel(pixel.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-accent" />
          </div>
        ) : stats ? (
          <motion.div variants={staggerContainer()} initial="hidden" animate="visible" className="space-y-6">
            {/* Stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {statCards.map((card) => (
                <motion.div key={card.label} variants={fadeUp}>
                  <Card className="border-border/50">
                    <CardContent className="p-4 text-center">
                      <card.icon className={`w-5 h-5 mx-auto mb-1 ${card.color}`} />
                      <p className="text-2xl font-heading font-bold">{card.value}</p>
                      <p className="text-xs text-muted-foreground">{card.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Conversion rate */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Overall Conversion Rate</span>
                    <span className={`text-lg font-bold ${conversionRate >= 5 ? "text-emerald-500" : "text-amber-500"}`}>
                      {conversionRate}%
                    </span>
                  </div>
                  <Progress value={conversionRate} className="h-2" />
                </CardContent>
              </Card>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Sources */}
              <motion.div variants={fadeUp}>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Top Lead Sources</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {stats.topSources.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No source data yet</p>
                    ) : stats.topSources.map((s, i) => (
                      <div key={s.source} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground w-4">{i + 1}.</span>
                          <span className="truncate max-w-[200px]">{s.source}</span>
                        </div>
                        <Badge variant="outline" className="text-xs">{s.count}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Top Segments */}
              <motion.div variants={fadeUp}>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Audience Segments</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {stats.topSegments.length === 0 ? (
                      <p className="text-xs text-muted-foreground">No segment data yet</p>
                    ) : stats.topSegments.map((s) => {
                      const total = stats.topSegments.reduce((a, b) => a + b.count, 0);
                      const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                      return (
                        <div key={s.segment}>
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="capitalize">{s.segment.replace(/_/g, " ")}</span>
                            <span className="text-xs text-muted-foreground">{pct}% ({s.count})</span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Lead Scores */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-accent" />
                    Top Scored Leads
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {stats.leadScores.length === 0 ? (
                    <div className="text-center py-6">
                      <p className="text-sm text-muted-foreground mb-2">No lead scores yet</p>
                      <Button size="sm" variant="outline" onClick={handleRefreshScores} disabled={scoring}>
                        {scoring ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <RefreshCw className="w-3 h-3 mr-1" />}
                        Compute Scores
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {stats.leadScores.map((lead) => (
                        <div key={lead.email} className="flex items-center justify-between py-2 border-b border-border/30 last:border-0">
                          <div>
                            <p className="text-sm font-medium truncate max-w-[250px]">{lead.email}</p>
                            <div className="flex gap-1 mt-0.5">
                              {Object.keys(lead.signals).map((sig) => (
                                <Badge key={sig} variant="outline" className="text-[10px] px-1 py-0">
                                  {sig.replace(/_/g, " ")}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className={`text-lg font-bold ${lead.score >= 50 ? "text-emerald-500" : lead.score >= 25 ? "text-amber-500" : "text-muted-foreground"}`}>
                            {lead.score}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Leads */}
            <motion.div variants={fadeUp}>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Recent Leads</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {stats.recentLeads.map((lead, i) => (
                      <div key={i} className="flex items-center justify-between py-1.5 border-b border-border/30 last:border-0 text-sm">
                        <div>
                          <span className="truncate max-w-[200px] block">{lead.email}</span>
                          <span className="text-xs text-muted-foreground">{lead.source}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(lead.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ) : null}

        {/* Tracking Pixels Section */}
        <Card className="mt-8">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Tracking Pixels
              </CardTitle>
              <Dialog open={pixelDialogOpen} onOpenChange={setPixelDialogOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1">
                    <Plus className="w-4 h-4" /> Add Pixel
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Tracking Pixel</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-2">
                    <div>
                      <Label>Pixel Type</Label>
                      <Select value={newPixelType} onValueChange={setNewPixelType}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {PIXEL_TYPES.map(pt => (
                            <SelectItem key={pt.value} value={pt.value}>{pt.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Pixel ID</Label>
                      <Input
                        value={newPixelId}
                        onChange={e => setNewPixelId(e.target.value)}
                        placeholder={PIXEL_TYPES.find(p => p.value === newPixelType)?.placeholder}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        {newPixelType === "gtm" && "Find this in your Google Tag Manager account → Admin → Container ID"}
                        {newPixelType === "google_analytics" && "Find this in Google Analytics → Admin → Data Streams → Measurement ID"}
                        {newPixelType === "meta_pixel" && "Find this in Meta Events Manager → Data Sources → Pixel ID"}
                        {newPixelType === "linkedin_insight" && "Find this in LinkedIn Campaign Manager → Analyze → Insight Tag"}
                      </p>
                    </div>
                    <Button onClick={addPixel} disabled={!newPixelId.trim() || pixelsLoading} className="w-full">
                      {pixelsLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                      Add Pixel
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {pixels.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No tracking pixels configured yet. Click "Add Pixel" to add your Google Tag Manager, GA4, Meta, or LinkedIn pixel.
              </p>
            ) : (
              <div className="space-y-2">
                {pixels.map(pixel => {
                  const typeInfo = PIXEL_TYPES.find(p => p.value === pixel.pixel_type);
                  return (
                    <div key={pixel.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-muted/20">
                      <div className="flex items-center gap-3">
                        <Badge variant={pixel.is_active ? "default" : "outline"} className="text-xs">
                          {pixel.is_active ? "Active" : "Inactive"}
                        </Badge>
                        <div>
                          <p className="text-sm font-medium">{typeInfo?.label || pixel.pixel_type}</p>
                          <p className="text-xs text-muted-foreground font-mono">{pixel.pixel_id}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => togglePixel(pixel.id, pixel.is_active)}
                          title={pixel.is_active ? "Deactivate" : "Activate"}
                        >
                          {pixel.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive hover:text-destructive"
                          onClick={() => deletePixel(pixel.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default MarketingAnalytics;
