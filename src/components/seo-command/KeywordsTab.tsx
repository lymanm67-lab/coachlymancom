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
const PRIORITIES = ["high", "medium", "low"] as const;
const STATUSES = ["planned", "drafting", "published", "ranking", "needs-update"] as const;
const INTENTS = ["informational", "commercial", "transactional", "navigational"] as const;

type Keyword = {
  id: string;
  keyword: string;
  search_intent: string | null;
  business_lane: string;
  priority: string;
  competition_level: string | null;
  difficulty: number | null;
  search_volume: number | null;
  cpc: number | null;
  target_page_url: string | null;
  content_type: string | null;
  status: string;
  notes: string | null;
  semrush_synced_at: string | null;
};

export default function KeywordsTab() {
  const [rows, setRows] = useState<Keyword[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [enriching, setEnriching] = useState<string | null>(null);
  const [filterLane, setFilterLane] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [draft, setDraft] = useState({ keyword: "", business_lane: "coaching", priority: "medium", target_page_url: "", content_type: "blog", notes: "" });

  const load = async () => {
    setLoading(true);
    const q = supabase.from("seo_keywords").select("*").order("priority", { ascending: true }).order("updated_at", { ascending: false });
    const { data, error } = await q;
    if (error) toast.error(error.message); else setRows((data as Keyword[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!draft.keyword.trim()) return toast.error("Keyword required");
    setAdding(true);
    const { error } = await supabase.from("seo_keywords").insert({ ...draft, keyword: draft.keyword.trim() });
    setAdding(false);
    if (error) return toast.error(error.message);
    setDraft({ keyword: "", business_lane: "coaching", priority: "medium", target_page_url: "", content_type: "blog", notes: "" });
    toast.success("Keyword added");
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this keyword?")) return;
    const { error } = await supabase.from("seo_keywords").delete().eq("id", id);
    if (error) return toast.error(error.message);
    load();
  };

  const update = async (id: string, patch: Partial<Keyword>) => {
    const { error } = await supabase.from("seo_keywords").update(patch).eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  const enrich = async (row: Keyword) => {
    setEnriching(row.id);
    try {
      const { data, error } = await supabase.functions.invoke("seo-keyword-estimate", {
        body: { keywords: [row.keyword], business_lane: row.business_lane },
      });
      if (error) throw error;
      const r = data?.estimates?.results?.[0];
      if (!r) throw new Error("No estimate returned");
      await update(row.id, {
        search_intent: r.search_intent,
        search_volume: r.search_volume,
        difficulty: r.difficulty,
        cpc: r.cpc,
        competition_level: r.competition_level,
        semrush_synced_at: new Date().toISOString(),
      });
      toast.success(`Estimated: ${r.search_volume}/mo, KD ${r.difficulty}`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setEnriching(null);
    }
  };

  const filtered = rows.filter(r =>
    (filterLane === "all" || r.business_lane === filterLane) &&
    (filterStatus === "all" || r.status === filterStatus)
  );

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-muted/30 p-3">
        <p className="text-xs text-muted-foreground mb-2">
          Add keywords manually, then click <span className="font-semibold">AI Estimate</span> to get volume, difficulty, and intent.
          For real Semrush data on a single keyword, ask in chat: "Run Semrush on '[keyword]'".
        </p>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
          <Input placeholder="Keyword" value={draft.keyword} onChange={(e) => setDraft({ ...draft, keyword: e.target.value })} className="md:col-span-2" />
          <Select value={draft.business_lane} onValueChange={(v) => setDraft({ ...draft, business_lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{LANES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.priority} onValueChange={(v) => setDraft({ ...draft, priority: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
          </Select>
          <Input placeholder="Target URL (optional)" value={draft.target_page_url} onChange={(e) => setDraft({ ...draft, target_page_url: e.target.value })} />
          <Button onClick={add} disabled={adding} className="gap-1">
            {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add
          </Button>
        </div>
      </div>

      <div className="flex gap-2 items-center">
        <span className="text-xs text-muted-foreground">Filter:</span>
        <Select value={filterLane} onValueChange={setFilterLane}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All lanes</SelectItem>
            {LANES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        <span className="text-xs text-muted-foreground ml-auto">{filtered.length} of {rows.length}</span>
      </div>

      {loading ? (
        <div className="py-10 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted-foreground">No keywords yet. Add one above.</div>
      ) : (
        <div className="overflow-x-auto border rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th className="text-left p-2">Keyword</th>
                <th className="text-left p-2">Lane</th>
                <th className="text-left p-2">Priority</th>
                <th className="text-left p-2">Vol</th>
                <th className="text-left p-2">KD</th>
                <th className="text-left p-2">Intent</th>
                <th className="text-left p-2">Target</th>
                <th className="text-left p-2">Status</th>
                <th className="p-2 w-32"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className="border-t hover:bg-muted/20">
                  <td className="p-2 font-medium">{r.keyword}</td>
                  <td className="p-2"><Badge variant="outline" className="text-[10px]">{r.business_lane}</Badge></td>
                  <td className="p-2">
                    <Select value={r.priority} onValueChange={(v) => update(r.id, { priority: v })}>
                      <SelectTrigger className="h-7 text-xs w-24"><SelectValue /></SelectTrigger>
                      <SelectContent>{PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                    </Select>
                  </td>
                  <td className="p-2">{r.search_volume ?? "—"}</td>
                  <td className="p-2">{r.difficulty ?? "—"}</td>
                  <td className="p-2 text-[11px]">{r.search_intent ?? "—"}</td>
                  <td className="p-2 max-w-[180px] truncate text-[11px]">{r.target_page_url ?? "—"}</td>
                  <td className="p-2">
                    <Select value={r.status} onValueChange={(v) => update(r.id, { status: v })}>
                      <SelectTrigger className="h-7 text-xs w-28"><SelectValue /></SelectTrigger>
                      <SelectContent>{STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </td>
                  <td className="p-2 text-right">
                    <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => enrich(r)} disabled={enriching === r.id} title="AI estimate">
                      {enriching === r.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => remove(r.id)}>
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
