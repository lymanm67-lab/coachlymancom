import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Send, TestTube2 } from "lucide-react";

const CAMPAIGN_ID = "abc00e76-e6c4-4685-948e-9f9ffb70a978";
const PREVIEW_RECIPIENTS = ["info@focuseddriven.com"];
const EBN_TAGS = ["ebn-akron-canton", "ebn-out-of-state"];

interface Campaign {
  id: string;
  name: string;
  subject: string;
  html_body: string;
  status: string;
}

export default function JamieEnfieldPreview() {
  useRequireAdmin();
  const { toast } = useToast();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [counts, setCounts] = useState<{ total: number; ebn: number } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase
      .from("broadcast_campaigns")
      .select("id, name, subject, html_body, status")
      .eq("id", CAMPAIGN_ID)
      .maybeSingle();
    setCampaign(data as any);

    const { count: total } = await supabase
      .from("broadcast_contacts")
      .select("id", { count: "exact", head: true })
      .eq("status", "active")
      .or("is_unsubscribed.is.null,is_unsubscribed.eq.false");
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

  const sendTest = async () => {
    setBusy("test");
    try {
      const { error } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "send_campaign", campaign_id: CAMPAIGN_ID, test_recipients: PREVIEW_RECIPIENTS },
      });
      if (error) throw error;
      toast({ title: "Test sent", description: PREVIEW_RECIPIENTS.join(", ") });
    } catch (e) {
      toast({ title: "Test failed", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const sendNow = async () => {
    const recipients = (counts?.total ?? 0) - (counts?.ebn ?? 0);
    if (!confirm(`Send "Meet Jamie" to about ${recipients} recipients now?\n\nEBN contacts are excluded. This cannot be undone.`)) return;
    setBusy("send");
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: { action: "send_campaign", campaign_id: CAMPAIGN_ID },
      });
      if (error) throw error;
      toast({ title: "Broadcast started", description: JSON.stringify(data) });
      await load();
    } catch (e) {
      toast({ title: "Send failed", description: e instanceof Error ? e.message : String(e), variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const previewHtml = (campaign?.html_body || "").replace(/\{\{\s*first_name\s*\}\}/gi, "Sharon");

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <Helmet><title>Jamie Enfield Swap · Broadcast Preview</title></Helmet>

      <div>
        <h1 className="text-2xl font-bold">Jamie Enfield — Newsletter Swap</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Review the email below, send yourself a test, then release it to the full list. EBN contacts are excluded automatically.
        </p>
      </div>

      {counts && (
        <Card>
          <CardContent className="pt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-3xl font-bold">{(counts.total - counts.ebn).toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Will receive</div>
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

      {!campaign ? (
        <div className="p-8 text-muted-foreground">Loading…</div>
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div>
                <CardTitle className="text-lg">{campaign.name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">Subject: <strong>{campaign.subject}</strong></p>
                <p className="text-xs text-muted-foreground mt-1">
                  From: Dr. Lyman Montgomery &lt;lyman@coachlyman.com&gt; · Reply-to: lymanm67@gmail.com
                </p>
              </div>
              <Badge variant={campaign.status === "sent" ? "default" : "outline"}>{campaign.status}</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" disabled={busy === "test"} onClick={sendTest}>
                {busy === "test" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <TestTube2 className="w-4 h-4 mr-2" />}
                Send test to info@focuseddriven.com
              </Button>
              <Button size="sm" disabled={busy === "send" || campaign.status !== "draft"} onClick={sendNow}>
                {busy === "send" ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                Send NOW (excludes EBN)
              </Button>
            </div>

            <div className="border rounded-md overflow-hidden bg-white">
              <div className="px-3 py-2 text-xs bg-muted border-b">Live preview (first_name = "Sharon")</div>
              <div className="p-4" dangerouslySetInnerHTML={{ __html: previewHtml }} />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
