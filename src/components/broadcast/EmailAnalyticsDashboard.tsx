import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  BarChart3, Eye, MousePointerClick, MailX, TrendingUp, MessageSquare, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Mail, Users, Loader2, RefreshCw,
} from "lucide-react";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CampaignStats {
  id: string;
  name: string;
  subject: string;
  status: string;
  sent_at: string | null;
  total_sent: number;
  total_opens: number;
  total_clicks: number;
  total_bounced: number;
  total_replies: number;
  open_rate: number;
  click_rate: number;
  bounce_rate: number;
  reply_rate: number;
  ctr: number;
}

interface TimeSeriesPoint {
  date: string;
  opens: number;
  clicks: number;
}

export default function EmailAnalyticsDashboard() {
  const [campaigns, setCampaigns] = useState<CampaignStats[]>([]);
  const [overview, setOverview] = useState({ totalSent: 0, totalOpens: 0, totalClicks: 0, totalUnsubs: 0, totalBounced: 0, totalReplies: 0, avgOpenRate: 0, avgClickRate: 0, avgBounceRate: 0, avgReplyRate: 0 });
  const [topLinks, setTopLinks] = useState<{ url: string; clicks: number }[]>([]);
  const [recentOpens, setRecentOpens] = useState<any[]>([]);
  const [timeSeries, setTimeSeries] = useState<TimeSeriesPoint[]>([]);
  const [timeRange, setTimeRange] = useState("30d");
  const [loading, setLoading] = useState(true);

  const getDateFilter = () => {
    const now = new Date();
    const days = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : timeRange === "90d" ? 90 : 365;
    return new Date(now.getTime() - days * 86400000).toISOString();
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const since = getDateFilter();

    const [campsRes, opensRes, clicksRes, unsubsRes, bouncedSendsRes] = await Promise.all([
      supabase.from("broadcast_campaigns").select("id, name, subject, status, sent_at, total_sent, total_opens, total_clicks, total_failed").order("created_at", { ascending: false }).limit(50),
      supabase.from("email_opens" as any).select("campaign_id, email, opened_at, user_agent").gte("opened_at", since).order("opened_at", { ascending: false }).limit(5000),
      supabase.from("email_clicks" as any).select("campaign_id, email, url, clicked_at").gte("clicked_at", since).order("clicked_at", { ascending: false }).limit(5000),
      supabase.from("email_unsubscribes" as any).select("id").gte("unsubscribed_at", since),
      supabase.from("broadcast_sends").select("campaign_id, status").in("status", ["bounced", "failed", "complained"]),
    ]);

    const camps = (campsRes.data || []) as any[];
    const opens = (opensRes.data || []) as any[];
    const clicks = (clicksRes.data || []) as any[];
    const unsubs = (unsubsRes.data || []) as any[];
    const bouncedSends = (bouncedSendsRes.data || []) as any[];

    // Bounces per campaign (from broadcast_sends + total_failed fallback)
    const bouncesByCampaign = new Map<string, number>();
    bouncedSends.forEach((s: any) => {
      bouncesByCampaign.set(s.campaign_id, (bouncesByCampaign.get(s.campaign_id) || 0) + 1);
    });

    // Per-campaign unique opens/clicks computed from raw events (source of truth)
    const uniqueOpensByCampaign = new Map<string, Set<string>>();
    const totalOpensByCampaign = new Map<string, number>();
    opens.forEach((o: any) => {
      if (!o.campaign_id) return;
      if (!uniqueOpensByCampaign.has(o.campaign_id)) uniqueOpensByCampaign.set(o.campaign_id, new Set());
      if (o.email) uniqueOpensByCampaign.get(o.campaign_id)!.add(o.email);
      totalOpensByCampaign.set(o.campaign_id, (totalOpensByCampaign.get(o.campaign_id) || 0) + 1);
    });
    const uniqueClicksByCampaign = new Map<string, Set<string>>();
    const totalClicksByCampaign = new Map<string, number>();
    clicks.forEach((c: any) => {
      if (!c.campaign_id) return;
      if (!uniqueClicksByCampaign.has(c.campaign_id)) uniqueClicksByCampaign.set(c.campaign_id, new Set());
      if (c.email) uniqueClicksByCampaign.get(c.campaign_id)!.add(c.email);
      totalClicksByCampaign.set(c.campaign_id, (totalClicksByCampaign.get(c.campaign_id) || 0) + 1);
    });

    // Campaign stats — prefer raw event counts; fall back to stored totals if no events in window
    const campaignStats: CampaignStats[] = camps.map(c => {
      const sent = c.total_sent || 0;
      const uniqueOpens = uniqueOpensByCampaign.get(c.id)?.size ?? 0;
      const uniqueClicks = uniqueClicksByCampaign.get(c.id)?.size ?? 0;
      const totalOpenEvents = totalOpensByCampaign.get(c.id) ?? 0;
      const totalClickEvents = totalClicksByCampaign.get(c.id) ?? 0;
      const opns = uniqueOpens > 0 ? uniqueOpens : (c.total_opens || 0);
      const clks = uniqueClicks > 0 ? uniqueClicks : (c.total_clicks || 0);
      const bnc = bouncesByCampaign.get(c.id) ?? (c.total_failed || 0);
      const replies = 0; // reply tracking not yet wired up
      return {
        ...c,
        total_sent: sent,
        total_opens: opns,
        total_clicks: clks,
        total_bounced: bnc,
        total_replies: replies,
        open_rate: sent > 0 ? (opns / sent) * 100 : 0,
        click_rate: sent > 0 ? (clks / sent) * 100 : 0,
        bounce_rate: sent > 0 ? (bnc / sent) * 100 : 0,
        reply_rate: sent > 0 ? (replies / sent) * 100 : 0,
        ctr: opns > 0 ? Math.min((clks / opns) * 100, 100) : 0,
      };
    });
    setCampaigns(campaignStats);

    // Overview — sum unique opens/clicks across campaigns so it matches per-campaign cards
    const totalSent = camps.reduce((s, c) => s + (c.total_sent || 0), 0);
    const totalBounced = campaignStats.reduce((s, c) => s + c.total_bounced, 0);
    const totalReplies = 0;
    const totalOpens = campaignStats.reduce((s, c) => s + c.total_opens, 0);
    const totalClicks = campaignStats.reduce((s, c) => s + c.total_clicks, 0);
    const avgOpenRate = totalSent > 0 ? (totalOpens / totalSent) * 100 : 0;
    const avgClickRate = totalSent > 0 ? (totalClicks / totalSent) * 100 : 0;
    const avgBounceRate = totalSent > 0 ? (totalBounced / totalSent) * 100 : 0;
    const avgReplyRate = totalSent > 0 ? (totalReplies / totalSent) * 100 : 0;
    setOverview({ totalSent, totalOpens, totalClicks, totalUnsubs: unsubs.length, totalBounced, totalReplies, avgOpenRate, avgClickRate, avgBounceRate, avgReplyRate });

    // Top clicked links
    const linkMap = new Map<string, number>();
    clicks.forEach((c: any) => { linkMap.set(c.url, (linkMap.get(c.url) || 0) + 1); });
    setTopLinks(Array.from(linkMap.entries()).map(([url, clicks]) => ({ url, clicks })).sort((a, b) => b.clicks - a.clicks).slice(0, 10));

    // Recent opens
    setRecentOpens(opens.slice(0, 20));

    // Time series (group by day)
    const tsMap = new Map<string, { opens: number; clicks: number }>();
    opens.forEach((o: any) => {
      const day = o.opened_at?.slice(0, 10);
      if (!day) return;
      const existing = tsMap.get(day) || { opens: 0, clicks: 0 };
      existing.opens++;
      tsMap.set(day, existing);
    });
    clicks.forEach((c: any) => {
      const day = c.clicked_at?.slice(0, 10);
      if (!day) return;
      const existing = tsMap.get(day) || { opens: 0, clicks: 0 };
      existing.clicks++;
      tsMap.set(day, existing);
    });
    setTimeSeries(Array.from(tsMap.entries()).map(([date, d]) => ({ date, ...d })).sort((a, b) => a.date.localeCompare(b.date)));

    setLoading(false);
  }, [timeRange]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const StatCard = ({ title, value, icon: Icon, subtitle, color }: any) => (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
          </div>
          <div className={`p-3 rounded-full ${color || "bg-primary/10"}`}>
            <Icon className={`h-6 w-6 ${color ? "text-white" : "text-primary"}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Email Analytics</h2>
          <p className="text-muted-foreground">Track opens, clicks, and engagement across all campaigns</p>
        </div>
        <div className="flex gap-2">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="365d">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon" onClick={fetchData}><RefreshCw className="h-4 w-4" /></Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Emails Sent" value={overview.totalSent.toLocaleString()} icon={Mail} subtitle="All time" />
        <StatCard title="Total Opens" value={overview.totalOpens.toLocaleString()} icon={Eye} subtitle={`${overview.avgOpenRate.toFixed(1)}% open rate`} />
        <StatCard title="Total Clicks" value={overview.totalClicks.toLocaleString()} icon={MousePointerClick} subtitle={`${overview.avgClickRate.toFixed(1)}% click rate`} />
        <StatCard title="Unsubscribes" value={overview.totalUnsubs} icon={MailX} subtitle="This period" color="bg-destructive" />
      </div>

      {/* Rate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Rate</p>
                <p className="text-3xl font-bold mt-1">{overview.avgOpenRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">{overview.totalOpens.toLocaleString()} of {overview.totalSent.toLocaleString()} delivered</p>
              </div>
              <div className="p-3 rounded-full bg-primary/10"><Eye className="h-6 w-6 text-primary" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bounce Rate</p>
                <p className="text-3xl font-bold mt-1">{overview.avgBounceRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">{overview.totalBounced.toLocaleString()} bounced / failed</p>
              </div>
              <div className="p-3 rounded-full bg-destructive/10"><AlertTriangle className="h-6 w-6 text-destructive" /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <TooltipProvider>
                  <UITooltip>
                    <TooltipTrigger asChild>
                      <p className="text-sm text-muted-foreground cursor-help underline decoration-dotted">Reply Rate</p>
                    </TooltipTrigger>
                    <TooltipContent>Reply tracking requires inbound email setup. Currently shows 0% until enabled.</TooltipContent>
                  </UITooltip>
                </TooltipProvider>
                <p className="text-3xl font-bold mt-1">{overview.avgReplyRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">{overview.totalReplies.toLocaleString()} replies received</p>
              </div>
              <div className="p-3 rounded-full bg-accent/20"><MessageSquare className="h-6 w-6 text-accent-foreground" /></div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Engagement Timeline */}
      {timeSeries.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Engagement Timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="flex gap-1 items-end h-32">
              {timeSeries.slice(-30).map((point, i) => {
                const maxVal = Math.max(...timeSeries.map(p => p.opens + p.clicks), 1);
                const height = ((point.opens + point.clicks) / maxVal) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5" title={`${point.date}: ${point.opens} opens, ${point.clicks} clicks`}>
                    <div className="w-full rounded-t" style={{ height: `${height}%`, minHeight: "2px" }}>
                      <div className="bg-primary/30 w-full rounded-t" style={{ height: `${point.opens > 0 ? (point.opens / (point.opens + point.clicks)) * 100 : 50}%` }} />
                      <div className="bg-primary w-full" style={{ height: `${point.clicks > 0 ? (point.clicks / (point.opens + point.clicks)) * 100 : 50}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-2">
              <span className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded bg-primary/30" /> Opens</span>
              <span className="flex items-center gap-1 text-xs"><div className="w-3 h-3 rounded bg-primary" /> Clicks</span>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="campaigns">
        <TabsList>
          <TabsTrigger value="campaigns">Campaign Performance</TabsTrigger>
          <TabsTrigger value="links">Top Links</TabsTrigger>
          <TabsTrigger value="activity">Recent Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign</TableHead>
                  <TableHead className="text-right">Sent</TableHead>
                  <TableHead className="text-right">Open Rate</TableHead>
                  <TableHead className="text-right">Bounce Rate</TableHead>
                  <TableHead className="text-right">Reply Rate</TableHead>
                  <TableHead className="text-right">CTR</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {campaigns.map(c => (
                  <TableRow key={c.id}>
                    <TableCell>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-xs text-muted-foreground">{c.subject}</div>
                    </TableCell>
                    <TableCell className="text-right">{c.total_sent}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {c.open_rate.toFixed(1)}%
                        {c.total_sent > 0 && (c.open_rate > 25 ? <ArrowUpRight className="h-3 w-3 text-green-500" /> : <ArrowDownRight className="h-3 w-3 text-red-500" />)}
                      </div>
                      <div className="text-xs text-muted-foreground">{c.total_opens} opens</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className={c.bounce_rate > 5 ? "text-destructive font-medium" : ""}>
                        {c.bounce_rate.toFixed(1)}%
                      </div>
                      <div className="text-xs text-muted-foreground">{c.total_bounced} bounced</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div>{c.reply_rate.toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground">{c.total_replies} replies</div>
                    </TableCell>
                    <TableCell className="text-right">{c.ctr.toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge variant={c.status === "sent" ? "default" : "secondary"}>
                        {c.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {campaigns.length === 0 && (
                  <TableRow><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No campaigns yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="links" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">Most Clicked Links</CardTitle></CardHeader>
            <CardContent>
              {topLinks.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">No clicks recorded yet</p>
              ) : (
                <div className="space-y-3">
                  {topLinks.map((link, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground w-6">{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline truncate block">
                          {link.url}
                        </a>
                        <Progress value={(link.clicks / (topLinks[0]?.clicks || 1)) * 100} className="h-1.5 mt-1" />
                      </div>
                      <Badge variant="secondary">{link.clicks} clicks</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="mt-4">
          <Card>
            <CardHeader><CardTitle className="text-lg">Recent Opens</CardTitle></CardHeader>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Opened At</TableHead>
                  <TableHead>Device</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentOpens.map((o: any) => (
                  <TableRow key={o.id || o.opened_at}>
                    <TableCell className="font-medium">{o.email}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(o.opened_at).toLocaleString()}</TableCell>
                    <TableCell className="text-xs text-muted-foreground truncate max-w-[200px]">
                      {o.user_agent?.includes("Mobile") ? "📱 Mobile" : "💻 Desktop"}
                    </TableCell>
                  </TableRow>
                ))}
                {recentOpens.length === 0 && (
                  <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No opens recorded yet</TableCell></TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
