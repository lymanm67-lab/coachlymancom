import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, TestTube2, BarChart3, Monitor, Smartphone, Mail, MailCheck } from "lucide-react";
import EngagementBySegment from "@/components/admin/EngagementBySegment";

const AB_TEST_IDS = ["jamie-enfield-swap", "jamie-followup"];
const PREVIEW_RECIPIENTS = ["info@focuseddriven.com"];
const EBN_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

const SECTIONS = [
  {
    abTestId: "jamie-enfield-swap",
    title: "Email 1 & 2 Variants",
    description: "The intro swap email. Two subject lines and two story angles, split 50/50 across the list.",
    icon: Mail,
  },
  {
    abTestId: "jamie-followup",
    title: "Follow-up 1 & 2 Variants",
    description: "The Monday reminder about the free guide. Same 50/50 split, so no one receives both versions.",
    icon: MailCheck,
  },
];

interface Campaign {
  id: string;
  name: string;
  subject: string;
  html_body: string;
  status: string;
  total_sent: number | null;
  total_opens: number | null;
  total_clicks: number | null;
  segment_filter: Record<string, unknown> | null;
}

const pct = (n: number, d: number) => (d > 0 ? `${((n / d) * 100).toFixed(1)}%` : "—");

export default function JamieEnfieldPreview() {
  useRequireAdmin();
  const { toast } = useToast();
  const [variants, setVariants] = useState<Campaign[]>([]);
  const [counts, setCounts] = useState<{ total: number; ebn: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await supabase
      .from("broadcast_campaigns")
      .select("id, name, subject, html_body, status, total_sent, total_opens, total_clicks, segment_filter")
      .order("name");
    const rows = ((data || []) as any[]).filter((c) =>
      AB_TEST_IDS.includes(String((c.segment_filter || {}).ab_test_id)),
    );
    setVariants(rows as Campaign[]);
    setLoading(false);

    const { count: total } = await supabase
      .from("broadcast_contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "active");
    const { count: ebn } = await supabase
      .from("broadcast_contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .overlaps("tags", EBN_TAGS);
    setCounts({ total: total ?? 0, ebn: ebn ?? 0 });
  };

  useEffect(() => {
    load();
  }, []);

  const invoke = async (campaignId: string, test: boolean, label: string) => {
    setBusy(campaignId + label);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: {
          action: "send_campaign",
          campaign_id: campaignId,
          ...(test ? { test_recipients: PREVIEW_RECIPIENTS } : {}),
        },
      });
      if (error) throw error;
      toast({ title: test ? "Test sent" : "Broadcast started", description: JSON.stringify(data) });
      if (!test) await load();
    } catch (e) {
      toast({
        title: "Failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const eligible = counts ? counts.total - counts.ebn : 0;
  const perVariant = Math.round(eligible / 2);
  const groupOf = (c: Campaign) => String((c.segment_filter || {}).ab_group || "?");
  const testIdOf = (c: Campaign) => String((c.segment_filter || {}).ab_test_id || "");
  const sorted = (rows: Campaign[]) => [...rows].sort((a, b) => groupOf(a).localeCompare(groupOf(b)));

  const renderVariantCard = (v: Campaign) => (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">{v.name}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              Subject: <strong>{v.subject}</strong>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              From: Dr. Lyman Montgomery &lt;lyman@coachlyman.com&gt; · Reply-to: lymanm67@gmail.com
            </p>
          </div>
          <Badge variant={v.status === "sent" ? "default" : "outline"}>{v.status}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={busy === v.id + "test"}
            onClick={() => invoke(v.id, true, "test")}
          >
            {busy === v.id + "test" ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <TestTube2 className="w-4 h-4 mr-2" />
            )}
            Send test to info@focuseddriven.com
          </Button>
          <Button
            size="sm"
            disabled={busy === v.id + "send" || v.status !== "draft"}
            onClick={() => {
              if (
                !confirm(
                  `Send Variant ${groupOf(v)} ("${v.subject}") to its 50% split (about ${perVariant} recipients)?\n\nEBN contacts are excluded and no one receives both variants. This cannot be undone.`,
                )
              )
                return;
              invoke(v.id, false, "send");
            }}
          >
            {busy === v.id + "send" ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Send className="w-4 h-4 mr-2" />
            )}
            Send Variant {groupOf(v)} to its 50% split
          </Button>
        </div>

        <div className="border rounded-md overflow-hidden">
          <div className="px-3 py-2 text-xs bg-muted border-b flex items-center justify-between gap-2">
            <span>Live preview (first_name = "Sharon")</span>
            <div className="flex gap-1">
              <Button
                size="sm"
                variant={device === "desktop" ? "default" : "outline"}
                className="h-7 px-2"
                onClick={() => setDevice("desktop")}
              >
                <Monitor className="w-3.5 h-3.5 mr-1" /> Desktop
              </Button>
              <Button
                size="sm"
                variant={device === "mobile" ? "default" : "outline"}
                className="h-7 px-2"
                onClick={() => setDevice("mobile")}
              >
                <Smartphone className="w-3.5 h-3.5 mr-1" /> Mobile
              </Button>
            </div>
          </div>
          <div className="bg-muted/40 p-2 sm:p-4 flex justify-center">
            <iframe
              title={`Preview ${v.name}`}
              className="bg-white border-0 rounded w-full"
              style={{
                maxWidth: device === "mobile" ? 390 : "100%",
                height: 900,
              }}
              srcDoc={`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}</style></head><body>${(
                v.html_body || ""
              ).replace(/\{\{\s*first_name\s*\}\}/gi, "Sharon")}</body></html>`}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto space-y-10">
      <Helmet><title>Jamie Enfield A/B Test · Broadcast</title></Helmet>

      {/* 1. Overview */}
      <section className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Jamie Enfield Swap — A/B Test</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Two emails, each with two variants, split 50/50 across the list. Every contact receives exactly one
            version of each email. EBN contacts are excluded throughout.
          </p>
        </div>

        {counts && (
          <Card>
            <CardContent className="pt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold">{eligible.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Eligible contacts</div>
              </div>
              <div>
                <div className="text-3xl font-bold">{perVariant.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Approx. per variant</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-muted-foreground">{counts.total.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Active contacts</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-teal-500">{counts.ebn.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">EBN excluded</div>
              </div>
            </CardContent>
          </Card>
        )}
      </section>

      {/* 2. The emails, grouped by test */}
      {loading ? (
        <div className="p-8 text-muted-foreground">Loading…</div>
      ) : (
        SECTIONS.map((section) => {
          const rows = sorted(variants.filter((v) => testIdOf(v) === section.abTestId));
          if (rows.length === 0) return null;
          const Icon = section.icon;
          return (
            <section key={section.abTestId} className="space-y-4">
              <div className="border-b pb-3">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Icon className="w-5 h-5 text-muted-foreground" /> {section.title}
                </h2>
                <p className="text-sm text-muted-foreground mt-1">{section.description}</p>
              </div>

              <Tabs defaultValue={rows[0].id}>
                <TabsList>
                  {rows.map((v) => (
                    <TabsTrigger key={v.id} value={v.id}>
                      Variant {groupOf(v)}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {rows.map((v) => (
                  <TabsContent key={v.id} value={v.id} className="mt-4">
                    {renderVariantCard(v)}
                  </TabsContent>
                ))}
              </Tabs>
            </section>
          );
        })
      )}

      {/* 3. Performance */}
      <section className="space-y-4">
        <div className="border-b pb-3">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-muted-foreground" /> Performance
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Opens and clicks per variant, plus a breakdown by contact segment. Numbers appear once sends go out.
          </p>
        </div>

        {variants.some((v) => (v.total_sent ?? 0) > 0) ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Results by variant</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-muted-foreground border-b">
                      <th className="py-2">Email</th>
                      <th className="py-2">Variant</th>
                      <th className="py-2">Subject</th>
                      <th className="py-2 text-right">Sent</th>
                      <th className="py-2 text-right">Opens</th>
                      <th className="py-2 text-right">Open rate</th>
                      <th className="py-2 text-right">Clicks</th>
                      <th className="py-2 text-right">Click rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SECTIONS.flatMap((s) =>
                      sorted(variants.filter((v) => testIdOf(v) === s.abTestId)).map((v) => (
                        <tr key={v.id} className="border-b last:border-0">
                          <td className="py-2 text-muted-foreground">
                            {s.abTestId === "jamie-followup" ? "Follow-up" : "Email 1"}
                          </td>
                          <td className="py-2 font-semibold">{groupOf(v)}</td>
                          <td className="py-2">{v.subject}</td>
                          <td className="py-2 text-right">{(v.total_sent ?? 0).toLocaleString()}</td>
                          <td className="py-2 text-right">{(v.total_opens ?? 0).toLocaleString()}</td>
                          <td className="py-2 text-right">{pct(v.total_opens ?? 0, v.total_sent ?? 0)}</td>
                          <td className="py-2 text-right">{(v.total_clicks ?? 0).toLocaleString()}</td>
                          <td className="py-2 text-right">{pct(v.total_clicks ?? 0, v.total_sent ?? 0)}</td>
                        </tr>
                      )),
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6 text-sm text-muted-foreground">
              No sends recorded yet. Results appear here after the first broadcast goes out.
            </CardContent>
          </Card>
        )}

        <EngagementBySegment abTestIds={AB_TEST_IDS} />
      </section>
    </div>
  );
}
