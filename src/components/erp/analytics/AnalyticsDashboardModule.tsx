import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Globe, MousePointer, DollarSign, Eye, Users, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useState } from "react";

const trafficSources = [
  { source: "Google Organic", sessions: 4520, conversions: 126, revenue: 12480, trend: "up" },
  { source: "Facebook Ads", sessions: 2890, conversions: 87, revenue: 8340, trend: "up" },
  { source: "Instagram", sessions: 1650, conversions: 42, revenue: 3780, trend: "down" },
  { source: "Direct", sessions: 1340, conversions: 38, revenue: 3200, trend: "up" },
  { source: "YouTube", sessions: 980, conversions: 29, revenue: 2610, trend: "up" },
  { source: "Email", sessions: 870, conversions: 52, revenue: 5100, trend: "up" },
  { source: "Affiliate", sessions: 620, conversions: 18, revenue: 1720, trend: "down" },
  { source: "Twitter/X", sessions: 340, conversions: 8, revenue: 640, trend: "down" },
];

const adCampaigns = [
  { name: "FDCA Lead Gen", platform: "Meta", spend: 1200, clicks: 890, leads: 67, cpl: 17.91, roas: 4.2, status: "active" },
  { name: "Sacred Greeks Awareness", platform: "Meta", spend: 800, clicks: 1240, leads: 34, cpl: 23.53, roas: 2.8, status: "active" },
  { name: "Rejection Advantage Retarget", platform: "Meta", spend: 450, clicks: 380, leads: 28, cpl: 16.07, roas: 5.1, status: "active" },
  { name: "Focus OS Search", platform: "Google", spend: 650, clicks: 420, leads: 22, cpl: 29.55, roas: 3.4, status: "paused" },
  { name: "Coaching Webinar Promo", platform: "YouTube", spend: 500, clicks: 310, leads: 15, cpl: 33.33, roas: 2.1, status: "active" },
];

const topPages = [
  { page: "/", views: 8420, avgTime: "2:34", bounceRate: 42 },
  { page: "/rejection-advantage", views: 3210, avgTime: "4:12", bounceRate: 28 },
  { page: "/clarity-app", views: 2890, avgTime: "3:45", bounceRate: 31 },
  { page: "/financial-command-center", views: 2100, avgTime: "5:02", bounceRate: 22 },
  { page: "/network", views: 1650, avgTime: "3:18", bounceRate: 35 },
  { page: "/audio-library", views: 1420, avgTime: "6:10", bounceRate: 18 },
];

const AnalyticsDashboardModule = () => {
  const [tab, setTab] = useState("overview");

  const totalSessions = trafficSources.reduce((s, t) => s + t.sessions, 0);
  const totalConversions = trafficSources.reduce((s, t) => s + t.conversions, 0);
  const totalRevenue = trafficSources.reduce((s, t) => s + t.revenue, 0);
  const totalAdSpend = adCampaigns.reduce((s, c) => s + c.spend, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { icon: Eye, label: "Sessions", value: totalSessions.toLocaleString(), color: "text-primary" },
          { icon: MousePointer, label: "Conversions", value: totalConversions.toString(), color: "text-emerald-400" },
          { icon: TrendingUp, label: "Conv. Rate", value: `${((totalConversions / totalSessions) * 100).toFixed(1)}%`, color: "text-sky-400" },
          { icon: DollarSign, label: "Revenue", value: `$${totalRevenue.toLocaleString()}`, color: "text-amber-400" },
          { icon: BarChart3, label: "Ad Spend", value: `$${totalAdSpend.toLocaleString()}`, color: "text-rose-400" },
        ].map(m => (
          <Card key={m.label} className="bg-card/80 border-border/40">
            <CardContent className="pt-5">
              <div className="flex items-center gap-3">
                <m.icon className={`w-5 h-5 ${m.color}`} />
                <div>
                  <p className="text-xs text-muted-foreground">{m.label}</p>
                  <p className="text-xl font-bold">{m.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-muted/30">
          <TabsTrigger value="overview">Traffic Sources</TabsTrigger>
          <TabsTrigger value="ads">Ad Campaigns</TabsTrigger>
          <TabsTrigger value="pages">Top Pages</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Source</th>
                    <th className="text-right px-4 py-3 font-medium">Sessions</th>
                    <th className="text-right px-4 py-3 font-medium">Conversions</th>
                    <th className="text-right px-4 py-3 font-medium">Revenue</th>
                    <th className="text-right px-4 py-3 font-medium">Conv. Rate</th>
                    <th className="text-center px-4 py-3 font-medium">Trend</th>
                  </tr>
                </thead>
                <tbody>
                  {trafficSources.map(t => (
                    <tr key={t.source} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{t.source}</td>
                      <td className="px-4 py-3 text-right font-mono">{t.sessions.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono">{t.conversions}</td>
                      <td className="px-4 py-3 text-right font-mono">${t.revenue.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono">{((t.conversions / t.sessions) * 100).toFixed(1)}%</td>
                      <td className="px-4 py-3 text-center">
                        {t.trend === "up" ? <ArrowUpRight className="w-4 h-4 text-emerald-400 mx-auto" /> : <ArrowDownRight className="w-4 h-4 text-red-400 mx-auto" />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ads" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Campaign</th>
                    <th className="text-left px-4 py-3 font-medium">Platform</th>
                    <th className="text-right px-4 py-3 font-medium">Spend</th>
                    <th className="text-right px-4 py-3 font-medium">Clicks</th>
                    <th className="text-right px-4 py-3 font-medium">Leads</th>
                    <th className="text-right px-4 py-3 font-medium">CPL</th>
                    <th className="text-right px-4 py-3 font-medium">ROAS</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {adCampaigns.map(c => (
                    <tr key={c.name} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{c.platform}</td>
                      <td className="px-4 py-3 text-right font-mono">${c.spend.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.clicks}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.leads}</td>
                      <td className="px-4 py-3 text-right font-mono">${c.cpl.toFixed(2)}</td>
                      <td className="px-4 py-3 text-right font-mono">{c.roas}x</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={c.status === "active" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" : "bg-muted text-muted-foreground"}>{c.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pages" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Page</th>
                    <th className="text-right px-4 py-3 font-medium">Page Views</th>
                    <th className="text-right px-4 py-3 font-medium">Avg. Time</th>
                    <th className="text-right px-4 py-3 font-medium">Bounce Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {topPages.map(p => (
                    <tr key={p.page} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-mono text-foreground">{p.page}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.views.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{p.avgTime}</td>
                      <td className="px-4 py-3 text-right">
                        <span className={p.bounceRate > 35 ? "text-amber-400" : "text-emerald-400"}>{p.bounceRate}%</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AnalyticsDashboardModule;
