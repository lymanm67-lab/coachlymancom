import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, Loader2, RefreshCw } from "lucide-react";

interface Row {
  campaign_id: string;
  campaign_name: string;
  variant: string;
  segment: string;
  sent: number;
  unique_opens: number;
  unique_clicks: number;
}

const pct = (n: number, d: number) => (d > 0 ? `${((n / d) * 100).toFixed(1)}%` : "—");

interface Props {
  /** ab_test_id values to report on, e.g. ["jamie-followup"] */
  abTestIds: string[];
  title?: string;
}

export default function EngagementBySegment({ abTestIds, title = "Performance by variant and segment" }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [testId, setTestId] = useState(abTestIds[0]);

  const load = async (id: string) => {
    setLoading(true);
    const { data, error } = await supabase.rpc("broadcast_engagement_by_segment" as any, {
      _ab_test_id: id,
    });
    if (error) console.error("engagement report failed:", error.message);
    setRows(((data || []) as any[]).map((r) => ({
      ...r,
      sent: Number(r.sent),
      unique_opens: Number(r.unique_opens),
      unique_clicks: Number(r.unique_clicks),
    })) as Row[]);
    setLoading(false);
  };

  useEffect(() => {
    load(testId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testId]);

  const variants = Array.from(new Set(rows.map((r) => r.variant))).sort();
  const segments = Array.from(new Set(rows.map((r) => r.segment))).sort();

  const cell = (variant: string, segment: string) =>
    rows.find((r) => r.variant === variant && r.segment === segment);

  const totalFor = (variant: string) =>
    rows
      .filter((r) => r.variant === variant)
      .reduce(
        (acc, r) => ({
          sent: acc.sent + r.sent,
          opens: acc.opens + r.unique_opens,
          clicks: acc.clicks + r.unique_clicks,
        }),
        { sent: 0, opens: 0, clicks: 0 },
      );

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-base flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> {title}
          </CardTitle>
          <div className="flex items-center gap-2">
            {abTestIds.length > 1 && (
              <Select value={testId} onValueChange={setTestId}>
                <SelectTrigger className="w-[220px] h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {abTestIds.map((id) => (
                    <SelectItem key={id} value={id}>{id}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <Button variant="outline" size="sm" onClick={() => load(testId)} disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground mt-1">
          Unique opens and clicks per recipient, tracked by pixel and rewritten links. Contacts appear under each tag
          they carry, so segment rows can overlap.
        </p>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="py-6 text-sm text-muted-foreground">Loading engagement…</div>
        ) : rows.length === 0 ? (
          <div className="py-6 text-sm text-muted-foreground">
            No sends recorded yet. Numbers appear once the campaign goes out.
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 mb-6">
              {variants.map((v) => {
                const t = totalFor(v);
                return (
                  <div key={v} className="rounded-lg border p-4">
                    <div className="text-sm font-semibold mb-2">Variant {v}</div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <div className="text-xl font-bold">{t.sent.toLocaleString()}</div>
                        <div className="text-[11px] text-muted-foreground">Sent</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold">{pct(t.opens, t.sent)}</div>
                        <div className="text-[11px] text-muted-foreground">Open rate</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold">{pct(t.clicks, t.sent)}</div>
                        <div className="text-[11px] text-muted-foreground">Click rate</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-muted-foreground border-b">
                    <th className="py-2">Segment</th>
                    {variants.map((v) => (
                      <th key={v} className="py-2 text-right">Variant {v} (sent / open / click)</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {segments.map((s) => (
                    <tr key={s} className="border-b last:border-0">
                      <td className="py-2 font-medium">{s}</td>
                      {variants.map((v) => {
                        const c = cell(v, s);
                        return (
                          <td key={v} className="py-2 text-right tabular-nums">
                            {c
                              ? `${c.sent.toLocaleString()} / ${pct(c.unique_opens, c.sent)} / ${pct(c.unique_clicks, c.sent)}`
                              : "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
