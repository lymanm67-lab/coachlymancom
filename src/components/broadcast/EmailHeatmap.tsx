import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Loader2, MousePointerClick, BarChart3, TrendingUp, Link } from "lucide-react";

type ClickData = {
  url: string;
  link_text: string | null;
  count: number;
  unique_clickers: number;
};

type CampaignOption = {
  id: string;
  name: string;
  subject: string;
  total_sent: number | null;
};

export default function EmailHeatmap() {
  const [campaigns, setCampaigns] = useState<CampaignOption[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>("");
  const [clickData, setClickData] = useState<ClickData[]>([]);
  const [totalOpens, setTotalOpens] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchCampaigns = useCallback(async () => {
    const { data } = await supabase
      .from("broadcast_campaigns")
      .select("id, name, subject, total_sent")
      .eq("status", "sent")
      .order("sent_at", { ascending: false })
      .limit(50);
    setCampaigns((data as CampaignOption[]) || []);
    if (data && data.length > 0) setSelectedCampaignId(data[0].id);
    setLoading(false);
  }, []);

  useEffect(() => { fetchCampaigns(); }, [fetchCampaigns]);

  useEffect(() => {
    if (!selectedCampaignId) return;
    const fetchClicks = async () => {
      setLoading(true);
      const [clicksRes, opensRes] = await Promise.all([
        supabase
          .from("email_clicks")
          .select("url, link_text, email")
          .eq("campaign_id", selectedCampaignId),
        supabase
          .from("email_opens")
          .select("id")
          .eq("campaign_id", selectedCampaignId),
      ]);

      const clicks = clicksRes.data || [];
      setTotalOpens(opensRes.data?.length || 0);

      // Aggregate clicks by URL
      const urlMap = new Map<string, { url: string; link_text: string | null; emails: Set<string>; count: number }>();
      clicks.forEach((c: any) => {
        const key = c.url;
        if (!urlMap.has(key)) urlMap.set(key, { url: c.url, link_text: c.link_text, emails: new Set(), count: 0 });
        const entry = urlMap.get(key)!;
        entry.count++;
        entry.emails.add(c.email);
      });

      const aggregated: ClickData[] = Array.from(urlMap.values())
        .map((v) => ({ url: v.url, link_text: v.link_text, count: v.count, unique_clickers: v.emails.size }))
        .sort((a, b) => b.count - a.count);

      setClickData(aggregated);
      setLoading(false);
    };
    fetchClicks();
  }, [selectedCampaignId]);

  const selectedCampaign = campaigns.find((c) => c.id === selectedCampaignId);
  const totalClicks = clickData.reduce((s, d) => s + d.count, 0);
  const maxClicks = clickData.length > 0 ? clickData[0].count : 1;

  const getHeatColor = (count: number) => {
    const ratio = count / maxClicks;
    if (ratio > 0.75) return "bg-red-500/20 border-red-500 text-red-700 dark:text-red-300";
    if (ratio > 0.5) return "bg-orange-500/20 border-orange-500 text-orange-700 dark:text-orange-300";
    if (ratio > 0.25) return "bg-yellow-500/20 border-yellow-500 text-yellow-700 dark:text-yellow-300";
    return "bg-green-500/20 border-green-500 text-green-700 dark:text-green-300";
  };

  const getHeatBarWidth = (count: number) => `${Math.max(5, (count / maxClicks) * 100)}%`;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MousePointerClick className="h-5 w-5" /> Email Click Heatmap
          </CardTitle>
          <CardDescription>Visualize which links get the most engagement in your campaigns</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Select Campaign</Label>
            <Select value={selectedCampaignId} onValueChange={setSelectedCampaignId}>
              <SelectTrigger><SelectValue placeholder="Choose a sent campaign..." /></SelectTrigger>
              <SelectContent>
                {campaigns.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name} — {c.subject}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
          ) : !selectedCampaignId ? (
            <p className="text-center text-muted-foreground py-8">Select a campaign to view heatmap data</p>
          ) : (
            <>
              {/* Summary stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Card>
                  <CardContent className="pt-4 text-center">
                    <BarChart3 className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-2xl font-bold">{selectedCampaign?.total_sent || 0}</p>
                    <p className="text-xs text-muted-foreground">Emails Sent</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 text-center">
                    <TrendingUp className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-2xl font-bold">{totalOpens}</p>
                    <p className="text-xs text-muted-foreground">Opens</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 text-center">
                    <MousePointerClick className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-2xl font-bold">{totalClicks}</p>
                    <p className="text-xs text-muted-foreground">Total Clicks</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-4 text-center">
                    <Link className="h-5 w-5 mx-auto text-muted-foreground mb-1" />
                    <p className="text-2xl font-bold">{clickData.length}</p>
                    <p className="text-xs text-muted-foreground">Unique Links</p>
                  </CardContent>
                </Card>
              </div>

              {/* Heatmap bars */}
              {clickData.length === 0 ? (
                <p className="text-center text-muted-foreground py-6">No click data for this campaign yet</p>
              ) : (
                <div className="space-y-3">
                  <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">Click Distribution</h3>
                  {clickData.map((d, i) => (
                    <div key={i} className={`border rounded-lg p-3 ${getHeatColor(d.count)} transition-all`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{d.link_text || "Link"}</p>
                          <p className="text-xs truncate opacity-70">{d.url}</p>
                        </div>
                        <div className="flex gap-2 items-center ml-3">
                          <Badge variant="outline" className="text-xs whitespace-nowrap">
                            {d.count} clicks
                          </Badge>
                          <Badge variant="secondary" className="text-xs whitespace-nowrap">
                            {d.unique_clickers} unique
                          </Badge>
                          {selectedCampaign?.total_sent && (
                            <Badge className="text-xs whitespace-nowrap">
                              {((d.unique_clickers / (selectedCampaign.total_sent || 1)) * 100).toFixed(1)}% CTR
                            </Badge>
                          )}
                        </div>
                      </div>
                      {/* Heat bar */}
                      <div className="h-2 bg-background/50 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: getHeatBarWidth(d.count),
                            backgroundColor: d.count / maxClicks > 0.75 ? "hsl(0 84% 60%)" :
                              d.count / maxClicks > 0.5 ? "hsl(25 95% 53%)" :
                              d.count / maxClicks > 0.25 ? "hsl(45 93% 47%)" : "hsl(142 76% 36%)",
                          }}
                        />
                      </div>
                    </div>
                  ))}

                  {/* Click-through funnel */}
                  {selectedCampaign?.total_sent && totalOpens > 0 && (
                    <Card className="mt-4">
                      <CardContent className="pt-4">
                        <h4 className="font-semibold text-sm mb-3">Engagement Funnel</h4>
                        <div className="space-y-2">
                          {[
                            { label: "Delivered", value: selectedCampaign.total_sent || 0, pct: 100 },
                            { label: "Opened", value: totalOpens, pct: (totalOpens / (selectedCampaign.total_sent || 1)) * 100 },
                            { label: "Clicked", value: totalClicks, pct: (totalClicks / (selectedCampaign.total_sent || 1)) * 100 },
                          ].map((step, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <span className="text-xs w-16 text-muted-foreground">{step.label}</span>
                              <div className="flex-1 h-6 bg-muted rounded overflow-hidden relative">
                                <div
                                  className="h-full rounded bg-accent/70 transition-all duration-700"
                                  style={{ width: `${step.pct}%` }}
                                />
                                <span className="absolute inset-0 flex items-center justify-center text-xs font-medium">
                                  {step.value.toLocaleString()} ({step.pct.toFixed(1)}%)
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
