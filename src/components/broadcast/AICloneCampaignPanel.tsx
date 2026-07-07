import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Sparkles, Loader2, ClipboardPaste, Eye, Mail, Send, CalendarClock, Lightbulb } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { BRANDS } from "@/components/marketing/constants";
import RecipientPreviewDialog from "@/components/broadcast/RecipientPreviewDialog";
import ScheduleCampaignDialog from "@/components/broadcast/ScheduleCampaignDialog";

type Draft = { id: string; name: string; subject: string; html_body: string; scheduled_at?: string | null };

interface Props {
  onCreated?: () => void;
}

export default function AICloneCampaignPanel({ onCreated }: Props) {
  const [sample1, setSample1] = useState("");
  const [sample2, setSample2] = useState("");
  const [topic, setTopic] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [tone, setTone] = useState("Match the samples");
  const [brand, setBrand] = useState<string>("Growth Tools");
  const [includeFollowUp, setIncludeFollowUp] = useState(false);
  const [followUpDays, setFollowUpDays] = useState(3);
  const [scheduleAt, setScheduleAt] = useState<string>(""); // wall-clock "YYYY-MM-DDTHH:mm" in browser tz
  const [loading, setLoading] = useState(false);
  const [loadingSample, setLoadingSample] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [previewDraft, setPreviewDraft] = useState<Draft | null>(null);
  const [sendCampaign, setSendCampaign] = useState<Draft | null>(null);
  const [scheduleDraft, setScheduleDraft] = useState<Draft | null>(null);
  const [testEmail, setTestEmail] = useState("");
  const [testSendingId, setTestSendingId] = useState<string | null>(null);

  async function loadSample(matcher: string, slot: 1 | 2) {
    setLoadingSample(matcher);
    try {
      const { data, error } = await supabase
        .from("broadcast_campaigns")
        .select("name, subject, html_body")
        .ilike("name", `%${matcher}%`)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      if (!data) {
        toast.error(`No campaign found matching "${matcher}"`);
        return;
      }
      const text = `Subject: ${data.subject}\n\n${stripHtml(data.html_body || "")}`;
      if (slot === 1) setSample1(text);
      else setSample2(text);
      toast.success(`Loaded "${data.name}" into sample ${slot}`);
    } catch (e: any) {
      toast.error(e.message || "Failed to load sample");
    } finally {
      setLoadingSample(null);
    }
  }

  async function pasteFromClipboard(slot: 1 | 2) {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) { toast.error("Clipboard is empty"); return; }
      if (slot === 1) setSample1(text);
      else setSample2(text);
      toast.success(`Pasted into sample ${slot}`);
    } catch {
      toast.error("Clipboard access denied");
    }
  }

  async function generate() {
    if (!sample1.trim()) { toast.error("Paste at least one sample email"); return; }
    if (!topic.trim()) { toast.error("Describe the new campaign topic"); return; }
    if (!campaignName.trim()) { toast.error("Give the new campaign a name"); return; }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-clone-ai", {
        body: {
          sample1,
          sample2: sample2 || undefined,
          topic,
          campaignName,
          tone,
          brand: brand === "__none" ? null : brand,
          includeFollowUp,
          followUpDays,
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      const created: Draft[] = (data as any)?.campaigns ?? [];
      const respFollowUpDays = Number((data as any)?.followUpDays) || followUpDays;

      // Auto-schedule if the user picked a start date
      let scheduledCreated = created;
      if (scheduleAt) {
        const startMs = new Date(scheduleAt).getTime();
        if (!isNaN(startMs) && startMs > Date.now() - 30_000) {
          const updates = await Promise.all(
            created.map(async (d) => {
              const isFollowUp = /Follow-up/i.test(d.name);
              const when = new Date(
                isFollowUp ? startMs + respFollowUpDays * 86400000 : startMs
              ).toISOString();
              const { error: upErr } = await supabase
                .from("broadcast_campaigns")
                .update({ status: "scheduled", scheduled_at: when })
                .eq("id", d.id);
              if (upErr) return d;
              return { ...d, scheduled_at: when };
            })
          );
          scheduledCreated = updates;
          toast.success(`Scheduled ${updates.length} campaign${updates.length !== 1 ? "s" : ""} starting ${new Date(startMs).toLocaleString()}`);
        }
      } else {
        toast.success(`Created ${created.length} draft${created.length !== 1 ? "s" : ""}. Review, test, schedule, or send below.`);
      }

      setDrafts((prev) => [...scheduledCreated, ...prev]);
      setTopic("");
      onCreated?.();
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  }

  async function sendTest(draft: Draft) {
    const to = (testEmail || "").trim();
    if (!to || !/.+@.+\..+/.test(to)) { toast.error("Enter a valid test email address"); return; }
    setTestSendingId(draft.id);
    try {
      const { data, error } = await supabase.functions.invoke("broadcast-send", {
        body: {
          action: "send_campaign",
          campaign_id: draft.id,
          test_recipients: [to],
        },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success(`Test sent to ${to}`);
    } catch (e: any) {
      toast.error(e.message || "Test send failed");
    } finally {
      setTestSendingId(null);
    }
  }

  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Clone with AI
        </CardTitle>
        <CardDescription>
          Paste 1 or 2 existing emails (or load a past campaign like SharonAnn or Burnett), tell the AI what the new campaign is about, and get a ready-to-review draft. One AI call, saved straight to Drafts.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={!!loadingSample} onClick={() => loadSample("SharonAnn", 1)}>
            {loadingSample === "SharonAnn" ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : null}
            Load GrowthTools Sample → 1
          </Button>
          <Button size="sm" variant="outline" disabled={!!loadingSample} onClick={() => loadSample("Burnett", 2)}>
            {loadingSample === "Burnett" ? <Loader2 className="h-3 w-3 mr-1 animate-spin" /> : null}
            Load GrowthTools Sample → 2
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label>Sample email 1</Label>
              <Button size="sm" variant="ghost" onClick={() => pasteFromClipboard(1)}>
                <ClipboardPaste className="h-3 w-3 mr-1" /> Paste
              </Button>
            </div>
            <Textarea
              rows={10}
              placeholder={"Subject: ...\n\nPaste the full email body here."}
              value={sample1}
              onChange={(e) => setSample1(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <Label>Sample email 2 (optional)</Label>
              <Button size="sm" variant="ghost" onClick={() => pasteFromClipboard(2)}>
                <ClipboardPaste className="h-3 w-3 mr-1" /> Paste
              </Button>
            </div>
            <Textarea
              rows={10}
              placeholder="Optional second sample to reinforce voice."
              value={sample2}
              onChange={(e) => setSample2(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1">
          <Label>New campaign is about</Label>
          <Input
            placeholder='e.g. "Announce free grief-coaching webinar with Dr. Rita"'
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
          />
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="space-y-1">
            <Label>Campaign name</Label>
            <Input
              placeholder="Internal name"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Label>Brand</Label>
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__none">No brand</SelectItem>
                {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Tone</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Match the samples">Match the samples</SelectItem>
                <SelectItem value="Warm and personal">Warm and personal</SelectItem>
                <SelectItem value="Direct and punchy">Direct and punchy</SelectItem>
                <SelectItem value="Faith-forward">Faith-forward</SelectItem>
                <SelectItem value="Executive / B2B">Executive / B2B</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={includeFollowUp} onCheckedChange={(v) => setIncludeFollowUp(!!v)} />
              Also generate a follow-up
            </label>
          </div>
        </div>

        {/* Scheduling */}
        <div className="rounded-md border bg-muted/30 p-3 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <CalendarClock className="h-4 w-4 text-primary" /> Schedule (optional)
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Start date & time</Label>
              <Input
                type="datetime-local"
                value={scheduleAt}
                onChange={(e) => setScheduleAt(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground">Leave blank to save as drafts.</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Follow-up sends after (days)</Label>
              <Input
                type="number"
                min={1}
                max={30}
                value={followUpDays}
                onChange={(e) => setFollowUpDays(Math.max(1, Math.min(30, Number(e.target.value) || 3)))}
                disabled={!includeFollowUp}
              />
              <p className="text-[11px] text-muted-foreground">Only used if follow-up is enabled.</p>
            </div>
            <div className="space-y-1">
              <Label className="text-xs flex items-center gap-1"><Lightbulb className="h-3 w-3" /> Best time to launch</Label>
              <div className="text-xs text-muted-foreground leading-snug rounded-md border bg-background px-2 py-1.5">
                Tue–Thu, <b>10:00 AM</b> recipient local — highest opens.<br />
                Avoid Mon AM, Fri PM, weekends & holidays.
              </div>
              <button
                type="button"
                className="text-[11px] text-primary hover:underline"
                onClick={() => {
                  const d = new Date();
                  const day = d.getDay();
                  const daysUntilTue = ((2 - day + 7) % 7) || 7;
                  d.setDate(d.getDate() + daysUntilTue);
                  const pad = (n: number) => String(n).padStart(2, "0");
                  setScheduleAt(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T10:00`);
                }}
              >
                Use next Tue 10:00 AM
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={generate} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
            {scheduleAt ? "Generate & schedule campaign" : "Generate draft campaign"}
          </Button>
        </div>

        {drafts.length > 0 && (
          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h4 className="text-sm font-semibold">Drafts — review, test, schedule, or send</h4>
              <div className="flex items-center gap-2">
                <Label className="text-xs text-muted-foreground">Test address</Label>
                <Input
                  className="h-8 w-56 text-sm"
                  placeholder="you@example.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
              </div>
            </div>
            {drafts.map((d) => (
              <div key={d.id} className="rounded-md border p-3 flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{d.name}</p>
                  <p className="text-xs text-muted-foreground truncate">Subject: {d.subject}</p>
                  {d.scheduled_at && (
                    <p className="text-xs text-primary mt-0.5 flex items-center gap-1">
                      <CalendarClock className="h-3 w-3" /> Scheduled: {new Date(d.scheduled_at).toLocaleString()}
                    </p>
                  )}
                </div>
                <Button size="sm" variant="outline" onClick={() => setPreviewDraft(d)}>
                  <Eye className="h-3.5 w-3.5 mr-1" /> Review
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={testSendingId === d.id}
                  onClick={() => sendTest(d)}
                >
                  {testSendingId === d.id
                    ? <Loader2 className="h-3.5 w-3.5 mr-1 animate-spin" />
                    : <Mail className="h-3.5 w-3.5 mr-1" />}
                  Send test
                </Button>
                <Button size="sm" variant="outline" onClick={() => setScheduleDraft(d)}>
                  <CalendarClock className="h-3.5 w-3.5 mr-1" /> {d.scheduled_at ? "Reschedule" : "Schedule"}
                </Button>
                <Button size="sm" onClick={() => setSendCampaign(d)}>
                  <Send className="h-3.5 w-3.5 mr-1" /> Send now
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>

      {/* Review preview */}
      <Dialog open={!!previewDraft} onOpenChange={(o) => !o && setPreviewDraft(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{previewDraft?.name}</DialogTitle>
            <DialogDescription>Subject: {previewDraft?.subject}</DialogDescription>
          </DialogHeader>
          {previewDraft && (
            <div
              className="prose prose-sm max-w-none border rounded-md p-4 bg-background"
              dangerouslySetInnerHTML={{ __html: previewDraft.html_body }}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Send campaign (recipient picker + send) */}
      {sendCampaign && (
        <RecipientPreviewDialog
          open={!!sendCampaign}
          onOpenChange={(o) => !o && setSendCampaign(null)}
          campaignId={sendCampaign.id}
          campaignName={sendCampaign.name}
          onSent={() => {
            setSendCampaign(null);
            setDrafts((prev) => prev.filter((x) => x.id !== sendCampaign.id));
          }}
        />
      )}

      {/* Schedule a specific draft */}
      {scheduleDraft && (
        <ScheduleCampaignDialog
          open={!!scheduleDraft}
          onOpenChange={(o) => !o && setScheduleDraft(null)}
          campaignId={scheduleDraft.id}
          campaignName={scheduleDraft.name}
          currentScheduledAt={scheduleDraft.scheduled_at ?? null}
          onScheduled={async () => {
            const id = scheduleDraft.id;
            const { data } = await supabase
              .from("broadcast_campaigns")
              .select("scheduled_at")
              .eq("id", id)
              .maybeSingle();
            setDrafts((prev) => prev.map((x) => x.id === id ? { ...x, scheduled_at: data?.scheduled_at ?? null } : x));
            setScheduleDraft(null);
          }}
        />
      )}
    </Card>
  );
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
