import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, TestTube2, CalendarClock } from "lucide-react";

const EMAIL1_ID = "82e7f272-24fd-4a83-9b35-45e76998923c";
const EMAIL2_ID = "8e63774c-7f67-4952-a249-3266d7902b5c";
const EMAIL2_SCHEDULED_ISO = "2026-07-10T12:00:00Z"; // Fri 8am ET
const PREVIEW_RECIPIENTS = ["lymanm67@gmail.com", "sharonann@hamiltonguides.com"];

interface Campaign {
  id: string;
  name: string;
  subject: string;
  html_body: string;
  status: string;
  scheduled_at: string | null;
  segment_filter: any;
}

interface Counts {
  total: number;
  focusos: number;
  coachlyman: number;
}

function renderPreview(html: string, first = "Sharon") {
  return html
    .replace(/\{\{\s*first_name\s*\}\}/gi, first)
    .replace(/\{\{\s*name\s*\}\}/gi, first)
    .replace(/\{\{\s*agency\s*\}\}/gi, "your agency");
}

export default function SharonAnnPreview() {
  useRequireAdmin();
  const { toast } = useToast();
  const [email1, setEmail1] = useState<Campaign | null>(null);
  const [email2, setEmail2] = useState<Campaign | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase
      .from("broadcast_campaigns")
      .select("*")
      .in("id", [EMAIL1_ID, EMAIL2_ID]);
    setEmail1(data?.find((c) => c.id === EMAIL1_ID) as any);
    setEmail2(data?.find((c) => c.id === EMAIL2_ID) as any);

    const { count: total } = await supabase
      .from("broadcast_contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .or("is_unsubscribed.is.null,is_unsubscribed.eq.false");
    const { count: focusos } = await supabase
      .from("broadcast_contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .or("is_unsubscribed.is.null,is_unsubscribed.eq.false")
      .contains("tags", ["focusos-import"]);
    setCounts({
      total: total ?? 0,
      focusos: focusos ?? 0,
      coachlyman: (total ?? 0) - (focusos ?? 0),
    });
  };

  useEffect(() => {
    load();
  }, []);

  const sendPreview = async (campaignId: string) => {
    setBusy(`preview-${campaignId}`);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: {
          action: "send_campaign",
          campaign_id: campaignId,
          test_recipients: PREVIEW_RECIPIENTS,
        },
      });
      if (error) throw error;
      toast({
        title: "Preview sent",
        description: `Sent to ${PREVIEW_RECIPIENTS.join(", ")}`,
      });
      console.log("preview result", data);
    } catch (e) {
      toast({
        title: "Preview failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const sendNow = async (campaignId: string, label: string) => {
    if (!confirm(`SEND "${label}" to ${counts?.total ?? "?"} recipients NOW?\n\nThis cannot be undone.`)) return;
    setBusy(`send-${campaignId}`);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "send_campaign", campaign_id: campaignId },
      });
      if (error) throw error;
      toast({ title: "Broadcast started", description: JSON.stringify(data) });
      await load();
    } catch (e) {
      toast({
        title: "Send failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const scheduleFriday = async () => {
    if (!confirm(`Schedule Email 2 for Fri 7/10 8am ET (${EMAIL2_SCHEDULED_ISO})?`)) return;
    setBusy(`schedule-${EMAIL2_ID}`);
    try {
      const { error } = await supabase
        .from("broadcast_campaigns")
        .update({ status: "scheduled", scheduled_at: EMAIL2_SCHEDULED_ISO })
        .eq("id", EMAIL2_ID);
      if (error) throw error;
      toast({ title: "Scheduled", description: "Email 2 will auto-send Fri 7/10 8am ET." });
      await load();
    } catch (e) {
      toast({
        title: "Schedule failed",
        description: e instanceof Error ? e.message : String(e),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  const renderCard = (c: Campaign | null, opts: { showSendNow: boolean; showSchedule: boolean }) => {
    if (!c) return <div className="p-8 text-muted-foreground">Loading…</div>;
    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="text-lg">{c.name}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">Subject: <strong>{c.subject}</strong></p>
              <p className="text-xs text-muted-foreground mt-1">
                From: Dr. Lyman Montgomery &lt;lyman@coachlyman.com&gt; · Reply-to: lymanm67@gmail.com
              </p>
              {c.scheduled_at && (
                <p className="text-xs text-amber-600 mt-1">
                  Scheduled: {new Date(c.scheduled_at).toLocaleString()}
                </p>
              )}
            </div>
            <Badge variant={c.status === "sent" ? "default" : c.status === "scheduled" ? "secondary" : "outline"}>
              {c.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={busy === `preview-${c.id}`}
              onClick={() => sendPreview(c.id)}
            >
              {busy === `preview-${c.id}` ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TestTube2 className="w-4 h-4 mr-2" />}
              Send preview to Lyman + SharonAnn
            </Button>
            {opts.showSendNow && (
              <Button
                size="sm"
                disabled={busy === `send-${c.id}` || c.status !== "draft"}
                onClick={() => sendNow(c.id, c.name)}
              >
                {busy === `send-${c.id}` ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                Send NOW to full list ({counts?.total ?? "…"})
              </Button>
            )}
            {opts.showSchedule && (
              <Button
                size="sm"
                variant="secondary"
                disabled={busy === `schedule-${c.id}` || c.status !== "draft"}
                onClick={scheduleFriday}
              >
                {busy === `schedule-${c.id}` ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <CalendarClock className="w-4 h-4 mr-2" />}
                Schedule Fri 7/10 8am ET
              </Button>
            )}
          </div>

          <div className="border rounded-md overflow-hidden bg-white">
            <div className="px-3 py-2 text-xs bg-muted border-b">Live preview (first_name = "Sharon")</div>
            <div className="p-4" dangerouslySetInnerHTML={{ __html: renderPreview(c.html_body) }} />
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <Helmet><title>SharonAnn Freedom Friday · Broadcast Preview</title></Helmet>

      <div>
        <h1 className="text-2xl font-bold">SharonAnn Hamilton — Freedom Friday</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Two-email sequence. Email 1 sends today when you approve. Email 2 auto-sends Fri, Jul 10, 2026 at 8:00 AM ET.
        </p>
      </div>

      {counts && (
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold">{counts.total.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Total recipients (deduped)</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-amber-500">{counts.coachlyman.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">Coach Lyman audience</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-teal-500">{counts.focusos.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">FocusOS import</div>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center mt-4">
              Unsubscribed / suppressed contacts are filtered at send time.
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="email1">
        <TabsList className="grid grid-cols-2 w-full max-w-md">
          <TabsTrigger value="email1">Email 1 · Today</TabsTrigger>
          <TabsTrigger value="email2">Email 2 · Fri 7/10</TabsTrigger>
        </TabsList>
        <TabsContent value="email1" className="mt-4">
          {renderCard(email1, { showSendNow: true, showSchedule: false })}
        </TabsContent>
        <TabsContent value="email2" className="mt-4">
          {renderCard(email2, { showSendNow: false, showSchedule: true })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
