import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Sparkles, Trash2, Check, X } from "lucide-react";
import { toast } from "sonner";

const LANES = ["coaching", "compliance", "sacred_greeks", "shared"] as const;
const STATUSES = ["suggested", "applied", "rejected"] as const;

type Link = {
  id: string;
  source_path: string;
  target_path: string;
  anchor_text: string;
  lane: string | null;
  reason: string | null;
  status: string;
};

export default function InternalLinksTab() {
  const [rows, setRows] = useState<Link[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filterStatus, setFilterStatus] = useState("all");
  const [gen, setGen] = useState({ source_path: "/", lane: "coaching" });
  const [draft, setDraft] = useState({ source_path: "/", target_path: "/", anchor_text: "", lane: "coaching" });

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("seo_internal_links")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addRow = async () => {
    if (!draft.anchor_text.trim()) return toast.error("Anchor text required");
    const { error } = await supabase.from("seo_internal_links").insert(draft);
    if (error) return toast.error(error.message);
    toast.success("Added");
    setDraft({ ...draft, anchor_text: "" });
    load();
  };

  const generate = async () => {
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-internal-links", {
        body: gen,
      });
      if (error) throw error;
      const items: { target_path: string; anchor_text: string; reason: string }[] = data?.links || [];
      if (!items.length) throw new Error("No suggestions returned");
      const { error: insErr } = await supabase.from("seo_internal_links").insert(
        items.map((i) => ({
          source_path: gen.source_path,
          target_path: i.target_path,
          anchor_text: i.anchor_text,
          reason: i.reason,
          lane: gen.lane,
          status: "suggested",
        }))
      );
      if (insErr) throw insErr;
      toast.success(`${items.length} suggestions added`);
      load();
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const setStatus = async (id: string, status: string) => {
    await supabase.from("seo_internal_links").update({ status }).eq("id", id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete?")) return;
    await supabase.from("seo_internal_links").delete().eq("id", id);
    load();
  };

  const filtered = filterStatus === "all" ? rows : rows.filter((r) => r.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-primary" /> AI link suggestions
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input placeholder="Source page (e.g. /coaching)" value={gen.source_path} onChange={(e) => setGen({ ...gen, source_path: e.target.value })} />
          <Select value={gen.lane} onValueChange={(v) => setGen({ ...gen, lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Button onClick={generate} disabled={generating} size="sm">
          {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Suggest internal links
        </Button>
      </div>

      <div className="rounded-lg border p-4 space-y-2">
        <div className="text-sm font-medium">Add manually</div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <Input placeholder="Source" value={draft.source_path} onChange={(e) => setDraft({ ...draft, source_path: e.target.value })} />
          <Input placeholder="Target" value={draft.target_path} onChange={(e) => setDraft({ ...draft, target_path: e.target.value })} />
          <Input placeholder="Anchor text" value={draft.anchor_text} onChange={(e) => setDraft({ ...draft, anchor_text: e.target.value })} />
          <Button onClick={addRow} size="sm"><Plus className="w-4 h-4 mr-2" /> Add</Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No link suggestions yet.</div>
      ) : (
        <div className="rounded-lg border divide-y">
          {filtered.map((r) => (
            <div key={r.id} className="p-3 flex items-start gap-3">
              <div className="flex-1 space-y-1">
                <div className="text-sm">
                  <span className="font-mono text-xs">{r.source_path}</span>
                  <span className="text-muted-foreground"> → </span>
                  <span className="font-mono text-xs">{r.target_path}</span>
                </div>
                <div className="font-medium text-sm">Anchor: "{r.anchor_text}"</div>
                {r.reason && <div className="text-xs text-muted-foreground">{r.reason}</div>}
                <div className="flex gap-1 pt-1">
                  {r.lane && <Badge variant="outline" className="text-xs">{r.lane}</Badge>}
                  <Badge variant={r.status === "applied" ? "default" : r.status === "rejected" ? "secondary" : "outline"} className="text-xs">{r.status}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {r.status !== "applied" && (
                  <Button variant="ghost" size="icon" onClick={() => setStatus(r.id, "applied")} title="Mark applied">
                    <Check className="w-4 h-4 text-green-600" />
                  </Button>
                )}
                {r.status !== "rejected" && (
                  <Button variant="ghost" size="icon" onClick={() => setStatus(r.id, "rejected")} title="Reject">
                    <X className="w-4 h-4" />
                  </Button>
                )}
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
