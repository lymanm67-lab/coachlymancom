import { useState, useEffect, useCallback, useMemo } from "react";
import { format } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Eye, MousePointerClick, MailX, MessageSquare, AlertTriangle,
  ArrowUpRight, ArrowDownRight, Mail, Loader2, RefreshCw, CalendarIcon,
} from "lucide-react";
import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CampaignStats {
  id: string;
  name: string;
  subject: string;
  status: string;
  campaign_type: string | null;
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

interface TimeSeriesPoint { date: string; opens: number; clicks: number }

type RangeKey = "7d" | "30d" | "90d" | "365d" | "all" | "custom";

const PRESETS: { key: RangeKey; label: string }[] = [
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "90d", label: "Last 90 days" },
  { key: "365d", label: "Last year" },
  { key: "all", label: "All time" },
  { key: "custom", label: "Custom range…" },
];

function presetRange(key: RangeKey): { from: Date; to: Date } {
  const to = new Date();
  if (key === "all") return { from: new Date("2000-01-01"), to };
  const days = key === "7d" ? 7 : key === "30d" ? 30 : key === "90d" ? 90 : 365;
  return { from: new Date(to.getTime() - days * 86400000), to };
}

export default function EmailAnalyticsDashboard() {
  const [campaigns, setCampaigns] = useState<CampaignStats[]>([]);
  const [overview, setOverview] = useState({ totalSent: 0, totalOpens: 0, totalClicks: 0, totalUnsubs: 0, totalBounced: 0, totalReplies: 0, avgOpenRate: 0, avgClickRate: 0, avgBounceRate: 0, avgReplyRate: 0 });
  const [topLinks, setTopLinks] = useState<{ url: string; clicks: number }[]>([]);
  const [recentOpens, setRecentOpens] = useState<any[]>([]);
  const [timeSeries, setTimeSeries] = useState<TimeSeriesPoint[]>([]);
  const [rangeKey, setRangeKey] = useState<RangeKey>("30d");
  const [customRange, setCustomRange] = useState<{ from?: Date; to?: Date }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const statusOptions = useMemo(() => {
    const set = new Set(campaigns.map((c) => c.status).filter(Boolean));
    return Array.from(set).sort();
  }, [campaigns]);

  const typeOptions = useMemo(() => {
    const set = new Set(campaigns.map((c) => c.campaign_type || "uncategorized"));
    return Array.from(set).sort();
  }, [campaigns]);

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (typeFilter !== "all" && (c.campaign_type || "uncategorized") !== typeFilter) return false;
      return true;
    });
  }, [campaigns, statusFilter, typeFilter]);

  const funnel = useMemo(() => {
    const sent = filteredCampaigns.reduce((a, c) => a + c.total_sent, 0);
    const opens = filteredCampaigns.reduce((a, c) => a + c.total_opens, 0);
    const clicks = filteredCampaigns.reduce((a, c) => a + c.total_clicks, 0);
    const replies = filteredCampaigns.reduce((a, c) => a + c.total_replies, 0);
    const bounced = filteredCampaigns.reduce((a, c) => a + c.total_bounced, 0);
    return { sent, opens, clicks, replies, bounced };
  }, [filteredCampaigns]);


  const activeRange = useMemo(() => {
    if (rangeKey === "custom" && customRange.from && customRange.to) {
      return { from: customRange.from, to: customRange.to };
    }
    return presetRange(rangeKey === "custom" ? "30d" : rangeKey);
  }, [rangeKey, customRange]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.rpc("get_broadcast_analytics" as any, {
      p_from: activeRange.from.toISOString(),
      p_to: activeRange.to.toISOString(),
    });
    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }
    const payload = (data || {}) as any;
    const camps = (payload.campaigns || []) as any[];
    const totals = (payload.totals || {}) as any;

    const campaignStats: CampaignStats[] = camps.map((c) => {
      const sent = c.total_sent || 0;
      const opns = c.total_opens || 0;
      const clks = c.total_clicks || 0;
      const bnc = c.total_bounced || 0;
      const replies = 0;
      return {
        id: c.id,
        name: c.name,
        subject: c.subject,
        status: c.status,
        campaign_type: c.campaign_type ?? null,
        sent_at: c.sent_at,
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

    const totalSent = Number(totals.total_sent || 0);
    const totalOpens = Number(totals.total_opens || 0);
    const totalClicks = Number(totals.total_clicks || 0);
    const totalBounced = Number(totals.total_bounced || 0);
    setOverview({
      totalSent, totalOpens, totalClicks, totalBounced,
      totalUnsubs: Number(payload.unsubscribes || 0),
      totalReplies: 0,
      avgOpenRate: totalSent > 0 ? (totalOpens / totalSent) * 100 : 0,
      avgClickRate: totalSent > 0 ? (totalClicks / totalSent) * 100 : 0,
      avgBounceRate: totalSent > 0 ? (totalBounced / totalSent) * 100 : 0,
      avgReplyRate: 0,
    });
    setTimeSeries((payload.time_series || []).map((p: any) => ({ date: String(p.date).slice(0, 10), opens: Number(p.opens || 0), clicks: Number(p.clicks || 0) })));
    setTopLinks((payload.top_links || []).map((l: any) => ({ url: l.url, clicks: Number(l.clicks || 0) })));
    setRecentOpens(payload.recent_opens || []);
    setLoading(false);
  }, [activeRange.from, activeRange.to]);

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
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Email Analytics</h2>
          <p className="text-muted-foreground">
            {format(activeRange.from, "MMM d, yyyy")} – {format(activeRange.to, "MMM d, yyyy")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Select value={rangeKey} onValueChange={(v) => setRangeKey(v as RangeKey)}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {PRESETS.map((p) => (
                <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {rangeKey === "custom" && (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    {customRange.from ? format(customRange.from, "MMM d, yyyy") : "From"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <Calendar mode="single" selected={customRange.from} onSelect={(d) => setCustomRange((r) => ({ ...r, from: d ?? undefined }))} initialFocus />
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="justify-start gap-2">
                    <CalendarIcon className="h-4 w-4" />
                    {customRange.to ? format(customRange.to, "MMM d, yyyy") : "To"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="p-0" align="start">
                  <Calendar mode="single" selected={customRange.to} onSelect={(d) => setCustomRange((r) => ({ ...r, to: d ?? undefined }))} initialFocus />
                </PopoverContent>
              </Popover>
            </>
          )}

          <Button variant="outline" size="icon" onClick={fetchData} title="Refresh">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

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

      {/* Conversion Funnel */}
      <Card>
        <CardHeader className="space-y-3">
          <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <CardTitle className="text-lg">Conversion Funnel</CardTitle>
              <p className="text-xs text-muted-foreground">
                Stage counts and stage-to-stage conversion for {format(activeRange.from, "MMM d")} – {format(activeRange.to, "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40 h-9"><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {statusOptions.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-44 h-9"><SelectValue placeholder="Audience group" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All audience groups</SelectItem>
                  {typeOptions.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(statusFilter !== "all" || typeFilter !== "all") && (
                <Button variant="ghost" size="sm" className="h-9" onClick={() => { setStatusFilter("all"); setTypeFilter("all"); }}>
                  Clear
                </Button>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Showing {filteredCampaigns.length} of {campaigns.length} campaigns
          </p>
        </CardHeader>
        <CardContent>
          {(() => {
            const stages = [
              { key: "sent", label: "Sent", value: funnel.sent, icon: Mail, color: "bg-primary" },
              { key: "opened", label: "Opened", value: funnel.opens, icon: Eye, color: "bg-primary/80" },
              { key: "clicked", label: "Clicked", value: funnel.clicks, icon: MousePointerClick, color: "bg-primary/60" },
              { key: "replied", label: "Replied", value: funnel.replies, icon: MessageSquare, color: "bg-accent" },
            ];
            const top = stages[0].value || 1;
            return (
              <div className="space-y-3">
                {stages.map((s, i) => {
                  const prev = i === 0 ? null : stages[i - 1];
                  const stageRate = prev && prev.value > 0 ? (s.value / prev.value) * 100 : null;
                  const overallRate = (s.value / top) * 100;
                  const Icon = s.icon;
                  const isReplied = s.key === "replied";
                  return (
                    <div key={s.key} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{s.label}</span>
                          <span className="text-muted-foreground">{s.value.toLocaleString()}</span>
                          {isReplied && (
                            <TooltipProvider>
                              <UITooltip>
                                <TooltipTrigger asChild>
                                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground border rounded px-1 cursor-help">pending</span>
                                </TooltipTrigger>
                                <TooltipContent>Reply tracking requires inbound email setup.</TooltipContent>
                              </UITooltip>
                            </TooltipProvider>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          {stageRate !== null && (
                            <span>
                              {stageRate.toFixed(1)}% from {prev!.label}
                            </span>
                          )}
                          <span className="font-mono">{overallRate.toFixed(1)}% of Sent</span>
                        </div>
                      </div>
                      <div className="h-3 w-full rounded bg-muted overflow-hidden">
                        <div
                          className={`h-full ${s.color} transition-all`}
                          style={{ width: `${Math.min(overallRate, 100)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {funnel.sent === 0 && (
                  <p className="text-center text-sm text-muted-foreground py-4">No sends match the selected filters and date range.</p>
                )}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Engagement Timeline */}
      {timeSeries.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-lg">Engagement Timeline</CardTitle></CardHeader>
          <CardContent>
            <div className="flex gap-1 items-end h-32">
              {timeSeries.slice(-60).map((point, i) => {
                const maxVal = Math.max(...timeSeries.map((p) => p.opens + p.clicks), 1);
                const total = point.opens + point.clicks;
                const height = (total / maxVal) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-0.5" title={`${point.date}: ${point.opens} opens, ${point.clicks} clicks`}>
                    <div className="w-full rounded-t" style={{ height: `${height}%`, minHeight: "2px" }}>
                      <div className="bg-primary/30 w-full rounded-t" style={{ height: `${total > 0 ? (point.opens / total) * 100 : 50}%` }} />
                      <div className="bg-primary w-full" style={{ height: `${total > 0 ? (point.clicks / total) * 100 : 50}%` }} />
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
                {campaigns.map((c) => (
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
                      <Badge variant={c.status === "sent" ? "default" : "secondary"}>{c.status}</Badge>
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
                {recentOpens.map((o: any, idx: number) => (
                  <TableRow key={`${o.email}-${o.opened_at}-${idx}`}>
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
