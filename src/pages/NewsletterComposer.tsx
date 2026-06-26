import { useState } from "react";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Sparkles, Send, Calendar, Save, Eye, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SEGMENTS = [
  { value: "all", label: "All subscribers" },
  { value: "coaching", label: "Coaching" },
  { value: "leadership", label: "Leadership" },
  { value: "compliance", label: "Compliance" },
  { value: "sacred-greeks", label: "Sacred Greeks" },
];

export default function NewsletterComposer() {
  const { checking } = useRequireAdmin();
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [subject, setSubject] = useState("");
  const [preview, setPreview] = useState("");
  const [html, setHtml] = useState("");
  const [topic, setTopic] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [segment, setSegment] = useState("all");
  const [segmentCount, setSegmentCount] = useState<number | null>(null);

  if (checking) return null;

  async function callAi(mode: "draft" | "polish" | "subject" | "preview") {
    setBusy(mode);
    try {
      const { data, error } = await supabase.functions.invoke("newsletter-ai-assist", {
        body: { mode, title, html, topic },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      const content = String(data?.content || "").trim();
      if (mode === "draft" || mode === "polish") {
        setHtml(content.replace(/^```html\n?|\n?```$/g, ""));
        toast.success(mode === "draft" ? "Draft generated" : "Polished");
      } else if (mode === "subject") {
        try {
          const arr = JSON.parse(content.replace(/^```json\n?|\n?```$/g, ""));
          if (Array.isArray(arr)) setSubjects(arr.map(String));
        } catch {
          setSubjects(content.split("\n").map((s) => s.replace(/^[-\d.\s"]+|["]+$/g, "")).filter(Boolean).slice(0, 5));
        }
        toast.success("Subject lines suggested");
      } else if (mode === "preview") {
        setPreview(content.replace(/^["']|["']$/g, "").slice(0, 120));
        toast.success("Preview text suggested");
      }
    } catch (e: any) {
      toast.error(e?.message || "AI failed");
    } finally {
      setBusy(null);
    }
  }

  async function pushToBeehiiv(action: "draft" | "schedule" | "send") {
    if (!title.trim() || !html.trim()) return toast.error("Title and body required");
    if (action === "schedule" && !scheduledAt) return toast.error("Pick a schedule time");
    setBusy(action);
    try {
      const { data, error } = await supabase.functions.invoke("beehiiv-post", {
        body: {
          action,
          title,
          subtitle,
          subject_line: subject || title,
          preview_text: preview,
          html,
          scheduled_at: action === "schedule" ? new Date(scheduledAt).toISOString() : undefined,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(
        action === "draft" ? "Saved as draft in Beehiiv" :
        action === "schedule" ? "Scheduled in Beehiiv" : "Sending via Beehiiv",
      );
    } catch (e: any) {
      toast.error(e?.message || "Beehiiv push failed");
    } finally {
      setBusy(null);
    }
  }

  async function previewSegment() {
    setBusy("preview-segment");
    try {
      const { data, error } = await supabase.functions.invoke("iwill-segment-send", {
        body: { interest: segment, dry_run: true },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setSegmentCount(data.count);
      toast.success(`${data.count} subscribers in "${segment}"`);
    } catch (e: any) {
      toast.error(e?.message || "Preview failed");
    } finally {
      setBusy(null);
    }
  }

  async function sendSegment() {
    if (!subject.trim() || !html.trim()) return toast.error("Subject and body required");
    if (!confirm(`Send "${subject}" to ${segmentCount ?? "?"} subscribers in segment "${segment}"?`)) return;
    setBusy("send-segment");
    try {
      const { data, error } = await supabase.functions.invoke("iwill-segment-send", {
        body: { interest: segment, subject, html },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success(`Sent to ${data.sent} (${data.failed} failed)`);
    } catch (e: any) {
      toast.error(e?.message || "Send failed");
    } finally {
      setBusy(null);
    }
  }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Newsletter Composer</h1>
          <p className="text-muted-foreground">Draft The I WILL Letter and push to Beehiiv.</p>
        </div>

        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Title (web post)</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="The Day I Said I Can't" />
            </div>
            <div>
              <Label>Subtitle</Label>
              <Input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="Optional" />
            </div>
            <div>
              <Label>Email subject line</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Defaults to title" maxLength={120} />
            </div>
            <div>
              <Label>Preview text</Label>
              <Input value={preview} onChange={(e) => setPreview(e.target.value)} placeholder="Inbox preview line" maxLength={120} />
            </div>
          </div>

          {subjects.length > 0 && (
            <div className="rounded-md border p-3 space-y-2">
              <div className="text-sm font-medium">AI subject suggestions</div>
              {subjects.map((s, i) => (
                <button key={i} type="button" onClick={() => setSubject(s)} className="block text-left text-sm hover:underline">
                  {s}
                </button>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6 space-y-3">
          <div className="flex items-center justify-between">
            <Label>Body (HTML)</Label>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setShowPreview((p) => !p)}>
                <Eye className="h-4 w-4 mr-1" /> {showPreview ? "Edit" : "Preview"}
              </Button>
            </div>
          </div>
          {showPreview ? (
            <div className="prose prose-invert max-w-none border rounded-md p-4 min-h-[400px]" dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <Textarea value={html} onChange={(e) => setHtml(e.target.value)} className="min-h-[400px] font-mono text-sm" placeholder="<h2>The Shift</h2><p>...</p>" />
          )}

          <div className="space-y-2 pt-2 border-t">
            <Label className="text-xs uppercase tracking-wide text-muted-foreground">AI Assist</Label>
            <div className="flex flex-wrap gap-2">
              <Input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Topic / outline for AI draft" className="flex-1 min-w-[260px]" />
              <Button variant="secondary" disabled={!!busy} onClick={() => callAi("draft")}>
                {busy === "draft" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />}
                Draft from topic
              </Button>
              <Button variant="secondary" disabled={!!busy || !html} onClick={() => callAi("polish")}>
                {busy === "polish" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />}
                Polish
              </Button>
              <Button variant="secondary" disabled={!!busy || !html} onClick={() => callAi("subject")}>
                {busy === "subject" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />}
                Subject ideas
              </Button>
              <Button variant="secondary" disabled={!!busy || !html} onClick={() => callAi("preview")}>
                {busy === "preview" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Sparkles className="h-4 w-4 mr-1" />}
                Preview text
              </Button>
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <Label>Schedule for (local time)</Label>
              <Input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <Button variant="outline" disabled={!!busy} onClick={() => pushToBeehiiv("draft")}>
                {busy === "draft" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Save className="h-4 w-4 mr-1" />}
                Save draft in Beehiiv
              </Button>
              <Button variant="outline" disabled={!!busy || !scheduledAt} onClick={() => pushToBeehiiv("schedule")}>
                {busy === "schedule" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Calendar className="h-4 w-4 mr-1" />}
                Schedule
              </Button>
              <Button disabled={!!busy} onClick={() => pushToBeehiiv("send")}>
                {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Send className="h-4 w-4 mr-1" />}
                Send now
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Send and schedule create a confirmed post in Beehiiv. Beehiiv handles deliverability, unsubscribes, and final send. Review the post in Beehiiv before launch.
          </p>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <h2 className="text-lg font-semibold">Segmented bonus blast (Resend)</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Sends the subject + body above to a filtered slice of your I WILL Letter list directly via Resend. Use for targeted bonus drops (separate from the Beehiiv main send). Use {"{{first_name}}"} in body for personalization.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div>
              <Label>Segment (interest)</Label>
              <Select value={segment} onValueChange={(v) => { setSegment(v); setSegmentCount(null); }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SEGMENTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" disabled={!!busy} onClick={previewSegment}>
                {busy === "preview-segment" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Users className="h-4 w-4 mr-1" />}
                Preview count
              </Button>
              {segmentCount !== null && <span className="text-sm self-center">{segmentCount} subscribers</span>}
            </div>
            <div className="flex justify-end">
              <Button disabled={!!busy} onClick={sendSegment}>
                {busy === "send-segment" ? <Loader2 className="h-4 w-4 animate-spin mr-1" /> : <Send className="h-4 w-4 mr-1" />}
                Send to segment
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
