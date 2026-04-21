import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, ChevronLeft, Copy, ArrowUp, ArrowDown, FileDown } from "lucide-react";
import { POLL_TYPE_LABELS, getAudienceUrl } from "@/lib/livePoll";
import { exportPollsToPptx } from "@/lib/exportPollsToPptx";
import { toast } from "sonner";
import { QRCodeCanvas } from "qrcode.react";

interface Poll {
  id: string;
  session_id: string;
  question: string;
  type: keyof typeof POLL_TYPE_LABELS;
  options: { id: string; label: string }[];
  correct_answer: string | null;
  order_index: number;
  is_active: boolean;
}

const EngagementSessionEdit = () => {
  useRequireAdmin();
  const { id } = useParams<{ id: string }>();
  const [session, setSession] = useState<any>(null);
  const [polls, setPolls] = useState<Poll[]>([]);

  const load = async () => {
    if (!id) return;
    const [{ data: s }, { data: p }] = await Promise.all([
      supabase.from("live_poll_sessions").select("*").eq("id", id).single(),
      supabase.from("live_polls").select("*").eq("session_id", id).order("order_index"),
    ]);
    setSession(s);
    setPolls((p ?? []) as any);
  };

  useEffect(() => { load(); }, [id]);

  const updateSessionField = async (field: string, value: any) => {
    if (!id) return;
    await supabase.from("live_poll_sessions").update({ [field]: value }).eq("id", id);
    setSession((s: any) => ({ ...s, [field]: value }));
  };

  const addPoll = async () => {
    if (!id) return;
    const order = polls.length;
    const { data, error } = await supabase
      .from("live_polls")
      .insert({ session_id: id, question: "New question", type: "mc", options: [{ id: crypto.randomUUID(), label: "Option 1" }, { id: crypto.randomUUID(), label: "Option 2" }], order_index: order })
      .select()
      .single();
    if (error) return toast.error(error.message);
    setPolls([...polls, data as any]);
  };

  const updatePoll = async (pollId: string, patch: Partial<Poll>) => {
    setPolls((p) => p.map((x) => (x.id === pollId ? { ...x, ...patch } : x)));
    await supabase.from("live_polls").update(patch as any).eq("id", pollId);
  };

  const deletePoll = async (pollId: string) => {
    await supabase.from("live_polls").delete().eq("id", pollId);
    setPolls((p) => p.filter((x) => x.id !== pollId));
  };

  const movePoll = async (pollId: string, dir: -1 | 1) => {
    const idx = polls.findIndex((p) => p.id === pollId);
    const swap = idx + dir;
    if (swap < 0 || swap >= polls.length) return;
    const a = polls[idx], b = polls[swap];
    await Promise.all([
      supabase.from("live_polls").update({ order_index: b.order_index }).eq("id", a.id),
      supabase.from("live_polls").update({ order_index: a.order_index }).eq("id", b.id),
    ]);
    load();
  };

  if (!session) return <div className="p-8 text-muted-foreground">Loading…</div>;

  const audienceUrl = getAudienceUrl(session.join_code);

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <Link to="/admin/engagement" className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-4">
          <ChevronLeft className="w-4 h-4" /> All sessions
        </Link>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 space-y-3">
            <Input
              value={session.title}
              onChange={(e) => updateSessionField("title", e.target.value)}
              className="text-2xl font-heading font-bold h-auto py-2"
            />
            <div className="flex items-center gap-3">
              <Select value={session.status} onValueChange={(v) => updateSessionField("status", v)}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Link to={`/admin/engagement/${id}/control`}>
                <Button variant="outline">Open Control Panel</Button>
              </Link>
              <Link to={`/present/${id}`} target="_blank">
                <Button className="bg-amber-500 hover:bg-amber-600 text-black">Present</Button>
              </Link>
              <Button
                variant="outline"
                className="gap-1"
                onClick={async () => {
                  if (!polls.length) return toast.error("Add at least one poll first");
                  toast.loading("Building PowerPoint…", { id: "pptx" });
                  try {
                    await exportPollsToPptx({
                      sessionTitle: session.title,
                      joinCode: session.join_code,
                      polls: polls as any,
                      presenterUrlBase: window.location.origin,
                    });
                    toast.success("PowerPoint downloaded", { id: "pptx" });
                  } catch (e: any) {
                    toast.error(e.message ?? "Export failed", { id: "pptx" });
                  }
                }}
              >
                <FileDown className="w-4 h-4" /> Export to PowerPoint
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-4 text-center">
            <div className="bg-white p-3 rounded-lg inline-block">
              <QRCodeCanvas value={audienceUrl} size={140} />
            </div>
            <p className="font-mono text-2xl font-bold text-amber-400 mt-3">{session.join_code}</p>
            <button
              onClick={() => { navigator.clipboard.writeText(audienceUrl); toast.success("Link copied"); }}
              className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mt-2"
            >
              <Copy className="w-3 h-3" /> Copy join link
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-xl font-bold">Polls ({polls.length})</h2>
          <Button onClick={addPoll} size="sm" className="gap-1"><Plus className="w-4 h-4" /> Add poll</Button>
        </div>

        <div className="space-y-3">
          {polls.map((poll, i) => (
            <PollEditor
              key={poll.id}
              poll={poll}
              index={i}
              total={polls.length}
              onUpdate={(patch) => updatePoll(poll.id, patch)}
              onDelete={() => deletePoll(poll.id)}
              onMove={(d) => movePoll(poll.id, d)}
            />
          ))}
          {polls.length === 0 && (
            <div className="text-center py-12 border border-dashed border-border rounded-xl text-muted-foreground">
              No polls yet. Add your first poll above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const PollEditor = ({ poll, index, total, onUpdate, onDelete, onMove }: {
  poll: Poll; index: number; total: number;
  onUpdate: (p: Partial<Poll>) => void;
  onDelete: () => void;
  onMove: (d: -1 | 1) => void;
}) => {
  const supportsOptions = poll.type === "mc" || poll.type === "quiz" || poll.type === "ranking";

  return (
    <div className="rounded-xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="flex flex-col">
          <button onClick={() => onMove(-1)} disabled={index === 0} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><ArrowUp className="w-4 h-4" /></button>
          <span className="text-xs font-bold text-muted-foreground my-1">{index + 1}</span>
          <button onClick={() => onMove(1)} disabled={index === total - 1} className="text-muted-foreground hover:text-foreground disabled:opacity-30"><ArrowDown className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 space-y-2">
          <Textarea
            value={poll.question}
            onChange={(e) => onUpdate({ question: e.target.value })}
            placeholder="Question"
            rows={2}
          />
          <div className="flex gap-2">
            <Select value={poll.type} onValueChange={(v: any) => onUpdate({ type: v })}>
              <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(POLL_TYPE_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" onClick={onDelete} className="text-destructive ml-auto">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          {supportsOptions && (
            <div className="space-y-2 pt-2 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground">Options</p>
              {poll.options.map((opt, oi) => (
                <div key={opt.id} className="flex items-center gap-2">
                  {poll.type === "quiz" && (
                    <input
                      type="radio"
                      checked={poll.correct_answer === opt.id}
                      onChange={() => onUpdate({ correct_answer: opt.id })}
                      className="accent-emerald-500"
                      title="Correct answer"
                    />
                  )}
                  <Input
                    value={opt.label}
                    onChange={(e) => {
                      const next = [...poll.options];
                      next[oi] = { ...opt, label: e.target.value };
                      onUpdate({ options: next });
                    }}
                  />
                  <Button variant="ghost" size="sm" onClick={() => onUpdate({ options: poll.options.filter((o) => o.id !== opt.id) })}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onUpdate({ options: [...poll.options, { id: crypto.randomUUID(), label: `Option ${poll.options.length + 1}` }] })}
              >
                <Plus className="w-3 h-3 mr-1" /> Add option
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EngagementSessionEdit;
