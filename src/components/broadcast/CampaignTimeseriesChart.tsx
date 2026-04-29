import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, TrendingUp } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

type Campaign = { id: string; name: string; sent_at: string | null; created_at: string };
type RangeKey = "24h" | "7d" | "30d" | "all";

const RANGE_HOURS: Record<RangeKey, number | null> = {
  "24h": 24,
  "7d": 24 * 7,
  "30d": 24 * 30,
  all: null,
};

function bucketKey(ts: string, granularity: "hour" | "day"): string {
  const d = new Date(ts);
  if (granularity === "hour") {
    d.setMinutes(0, 0, 0);
  } else {
    d.setHours(0, 0, 0, 0);
  }
  return d.toISOString();
}

function formatLabel(iso: string, granularity: "hour" | "day"): string {
  const d = new Date(iso);
  return granularity === "hour"
    ? d.toLocaleString([], { month: "short", day: "numeric", hour: "numeric" })
    : d.toLocaleDateString([], { month: "short", day: "numeric" });
}

export default function CampaignTimeseriesChart() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [campaignId, setCampaignId] = useState<string>("");
  const [range, setRange] = useState<RangeKey>("7d");
  const [loading, setLoading] = useState(false);
  const [series, setSeries] = useState<
    Array<{ bucket: string; sent: number; opens: number; clicks: number; bounces: number }>
  >([]);
  const [totals, setTotals] = useState({ sent: 0, opens: 0, clicks: 0, bounces: 0 });

  const granularity: "hour" | "day" = range === "24h" ? "hour" : "day";

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_campaigns")
        .select("id, name, sent_at, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      const list = (data ?? []) as Campaign[];
      setCampaigns(list);
      if (list.length && !campaignId) setCampaignId(list[0].id);
    })();
  }, []);

  useEffect(() => {
    if (!campaignId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      const hours = RANGE_HOURS[range];
      const sinceIso = hours ? new Date(Date.now() - hours * 3600 * 1000).toISOString() : null;

      const sendsQ = supabase
        .from("broadcast_sends")
        .select("sent_at, status, created_at")
        .eq("campaign_id", campaignId);
      const opensQ = supabase
        .from("email_opens")
        .select("opened_at")
        .eq("campaign_id", campaignId);
      const clicksQ = supabase
        .from("email_clicks")
        .select("clicked_at")
        .eq("campaign_id", campaignId);

      if (sinceIso) {
        sendsQ.gte("created_at", sinceIso);
        opensQ.gte("opened_at", sinceIso);
        clicksQ.gte("clicked_at", sinceIso);
      }

      const [sendsRes, opensRes, clicksRes] = await Promise.all([sendsQ, opensQ, clicksQ]);
      if (cancelled) return;

      const buckets = new Map<
        string,
        { bucket: string; sent: number; opens: number; clicks: number; bounces: number }
      >();
      const ensure = (key: string) => {
        if (!buckets.has(key)) buckets.set(key, { bucket: key, sent: 0, opens: 0, clicks: 0, bounces: 0 });
        return buckets.get(key)!;
      };

      let tSent = 0, tOpens = 0, tClicks = 0, tBounces = 0;

      for (const r of sendsRes.data ?? []) {
        const ts = (r as any).sent_at ?? (r as any).created_at;
        if (!ts) continue;
        const k = bucketKey(ts, granularity);
        const row = ensure(k);
        const status = String((r as any).status ?? "");
        if (status === "sent" || status === "delivered" || status === "opened" || status === "clicked") {
          row.sent += 1;
          tSent += 1;
        }
        if (status === "bounced" || status === "failed" || status === "complained") {
          row.bounces += 1;
          tBounces += 1;
        }
      }
      for (const r of opensRes.data ?? []) {
        const k = bucketKey((r as any).opened_at, granularity);
        ensure(k).opens += 1;
        tOpens += 1;
      }
      for (const r of clicksRes.data ?? []) {
        const k = bucketKey((r as any).clicked_at, granularity);
        ensure(k).clicks += 1;
        tClicks += 1;
      }

      const sorted = Array.from(buckets.values()).sort((a, b) => a.bucket.localeCompare(b.bucket));
      setSeries(sorted);
      setTotals({ sent: tSent, opens: tOpens, clicks: tClicks, bounces: tBounces });
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [campaignId, range, granularity]);

  const chartData = useMemo(
    () => series.map((p) => ({ ...p, label: formatLabel(p.bucket, granularity) })),
    [series, granularity]
  );

  const stats = [
    { label: "Sent", value: totals.sent, color: "hsl(var(--primary))" },
    { label: "Opens", value: totals.opens, color: "hsl(142 76% 45%)" },
    { label: "Clicks", value: totals.clicks, color: "hsl(38 92% 50%)" },
    { label: "Bounces", value: totals.bounces, color: "hsl(0 72% 55%)" },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingUp className="h-4 w-4" /> Campaign Performance Over Time
        </CardTitle>
        <div className="flex flex-wrap gap-2">
          <Select value={campaignId} onValueChange={setCampaignId}>
            <SelectTrigger className="w-[260px]">
              <SelectValue placeholder="Select a campaign" />
            </SelectTrigger>
            <SelectContent>
              {campaigns.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="flex rounded-md border">
            {(["24h", "7d", "30d", "all"] as RangeKey[]).map((r) => (
              <Button
                key={r}
                size="sm"
                variant={range === r ? "default" : "ghost"}
                className="rounded-none first:rounded-l-md last:rounded-r-md"
                onClick={() => setRange(r)}
              >
                {r === "all" ? "All" : r.toUpperCase()}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border p-3">
              <div className="text-xs text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-semibold" style={{ color: s.color }}>
                {s.value.toLocaleString()}
              </div>
            </div>
          ))}
        </div>
        <div className="h-[320px] w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin mr-2" /> Loading…
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
              No activity in this range.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="label" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <YAxis allowDecimals={false} stroke="hsl(var(--muted-foreground))" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="sent" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="opens" stroke="hsl(142 76% 45%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="clicks" stroke="hsl(38 92% 50%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="bounces" stroke="hsl(0 72% 55%)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
