import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";

const LANES = ["coaching", "compliance", "sacred_greeks", "shared"] as const;
const FORMATS = ["blog", "video", "podcast", "lead-magnet", "social", "email"] as const;
const STATUSES = ["idea", "scheduled", "drafting", "published", "rejected"] as const;
const INTENTS = ["informational", "commercial", "transactional", "navigational"] as const;

type Idea = {
  id: string;
  title: string;
  format: string;
  lane: string | null;
  target_keyword: string | null;
  intent: string | null;
  priority: number;
  status: string;
  notes: string | null;
};

const empty = {
  title: "",
  format: "blog",
  lane: "coaching",
  target_keyword: "",
  intent: "informational",
  priority: 3,
  status: "idea",
  notes: "",
};

export default function ContentPlannerTab() {
  const [rows, setRows] = useState<Idea[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filterLane, setFilterLane] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [gen, setGen] = useState({ lane: "coaching", focus: "", count: 8 });
  const [draft, setDraft] = useState(empty);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("seo_content_ideas")
      .select("*")
      .order("priority")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!draft.title.trim()) return toast.error("Title required");
    const { error } = await supabase.from("seo_content_ideas").insert(draft);
    if (error) return toast.error(error.message);
    toast.success("Idea added");
    setDraft(empty);
    load();
  };

  const update = async (id: string, patch: Partial<Idea>) => {
    await supabase.from("seo_content_ideas").update(patch).eq("id", id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    await supabase.from("seo_content_ideas").delete().eq("id", id);
    load();
  };

  const generate = async () => {
    if (!gen.focus.trim()) return toast.error("Add a focus / niche prompt");
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-content-suggest", {
        body: gen,
      });
      if (error) throw error;
      const items: { title: string; format: string; target_keyword: string; intent: string; notes: string }[] = data?.ideas || [];
      if (!items.length) throw new Error("No ideas returned");
      const { error: insErr } = await supabase.from("seo_content_ideas").insert(
        items.map((i) => ({
          title: i.title,
          format: i.format || "blog",
          lane: gen.lane,
          target_keyword: i.target_keyword,
          intent: i.intent || "informational",
          notes: i.notes,
          priority: 3,
          status: "idea",
        }))
      );
      if (insErr) throw insErr;
      toast.success(`${items.length} ideas added`);
      load();
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const filtered = rows.filter(
    (r) =>
      (filterLane === "all" || r.lane === filterLane) &&
      (filterStatus === "all" || r.status === filterStatus)
  );

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-primary" /> Discover content opportunities
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <Select value={gen.lane} onValueChange={(v) => setGen({ ...gen, lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Focus / niche (e.g. 'compliance for solo CPAs')" value={gen.focus} onChange={(e) => setGen({ ...gen, focus: e.target.value })} className="md:col-span-2" />
        </div>
        <Button onClick={generate} disabled={generating} size="sm">
          {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Suggest content ideas
        </Button>
      </div>

      <div className="rounded-lg border p-4 space-y-2">
        <div className="text-sm font-medium">Add idea manually</div>
        <Input placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <Select value={draft.format} onValueChange={(v) => setDraft({ ...draft, format: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.lane} onValueChange={(v) => setDraft({ ...draft, lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.intent} onValueChange={(v) => setDraft({ ...draft, intent: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{INTENTS.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Target keyword" value={draft.target_keyword} onChange={(e) => setDraft({ ...draft, target_keyword: e.target.value })} />
        </div>
        <Textarea placeholder="Notes" rows={2} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
        <Button onClick={save} size="sm"><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={filterLane} onValueChange={setFilterLane}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All lanes</SelectItem>
            {LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No content ideas yet.</div>
      ) : (
        <div className="rounded-lg border divide-y">
          {filtered.map((r) => (
            <div key={r.id} className="p-3 flex items-start gap-3">
              <div className="flex-1 space-y-1">
                <div className="font-medium text-sm">{r.title}</div>
                {r.notes && <div className="text-xs text-muted-foreground">{r.notes}</div>}
                <div className="flex flex-wrap gap-1 pt-1">
                  <Badge variant="outline" className="text-xs">{r.format}</Badge>
                  {r.lane && <Badge variant="outline" className="text-xs">{r.lane}</Badge>}
                  {r.intent && <Badge variant="secondary" className="text-xs">{r.intent}</Badge>}
                  {r.target_keyword && <Badge variant="outline" className="text-xs">kw: {r.target_keyword}</Badge>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Select value={r.status} onValueChange={(v) => update(r.id, { status: v })}>
                  <SelectTrigger className="w-32 h-8"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
                <Button variant="ghost" size="icon" onClick={() => remove(r.id)}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
