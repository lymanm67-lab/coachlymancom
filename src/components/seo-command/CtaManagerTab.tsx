import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, Eye, EyeOff, Copy } from "lucide-react";
import { toast } from "sonner";

const LANES = ["coaching", "compliance", "sacred_greeks", "shared"] as const;
const STAGES = ["awareness", "consideration", "decision", "retention"] as const;
const VARIANTS = ["primary", "secondary", "outline", "ghost"] as const;

type Cta = {
  id: string;
  name: string;
  lane: string | null;
  funnel_stage: string | null;
  headline: string;
  body: string | null;
  button_label: string;
  button_href: string;
  variant: string;
  active: boolean;
};

const empty = {
  name: "",
  lane: "coaching",
  funnel_stage: "consideration",
  headline: "",
  body: "",
  button_label: "",
  button_href: "/",
  variant: "primary",
  active: true,
};

export default function CtaManagerTab() {
  const [rows, setRows] = useState<Cta[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLane, setFilterLane] = useState("all");
  const [draft, setDraft] = useState(empty);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("seo_ctas")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error(error.message);
    else setRows((data as any) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!draft.name || !draft.headline || !draft.button_label) return toast.error("Name, headline, button label required");
    const { error } = await supabase.from("seo_ctas").insert(draft);
    if (error) return toast.error(error.message);
    toast.success("CTA saved");
    setDraft(empty);
    load();
  };

  const toggle = async (r: Cta) => {
    await supabase.from("seo_ctas").update({ active: !r.active }).eq("id", r.id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete CTA?")) return;
    await supabase.from("seo_ctas").delete().eq("id", id);
    load();
  };

  const copySnippet = (r: Cta) => {
    const snippet = `<CtaBlock ctaId="${r.id}" />`;
    navigator.clipboard.writeText(snippet);
    toast.success("Snippet copied");
  };

  const filtered = filterLane === "all" ? rows : rows.filter((r) => r.lane === filterLane);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <div className="text-sm font-medium">New CTA</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input placeholder="Name (internal)" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <Select value={draft.lane} onValueChange={(v) => setDraft({ ...draft, lane: v })}>
            <SelectTrigger><SelectValue placeholder="Lane" /></SelectTrigger>
            <SelectContent>{LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.funnel_stage} onValueChange={(v) => setDraft({ ...draft, funnel_stage: v })}>
            <SelectTrigger><SelectValue placeholder="Stage" /></SelectTrigger>
            <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={draft.variant} onValueChange={(v) => setDraft({ ...draft, variant: v })}>
            <SelectTrigger><SelectValue placeholder="Variant" /></SelectTrigger>
            <SelectContent>{VARIANTS.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <Input placeholder="Headline" value={draft.headline} onChange={(e) => setDraft({ ...draft, headline: e.target.value })} />
        <Textarea placeholder="Body (optional)" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={2} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input placeholder="Button label" value={draft.button_label} onChange={(e) => setDraft({ ...draft, button_label: e.target.value })} />
          <Input placeholder="Button href" value={draft.button_href} onChange={(e) => setDraft({ ...draft, button_href: e.target.value })} />
        </div>
        <Button onClick={save} size="sm"><Plus className="w-4 h-4 mr-2" /> Save CTA</Button>
      </div>

      <div className="flex items-center gap-2">
        <Select value={filterLane} onValueChange={setFilterLane}>
          <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All lanes</SelectItem>
            {LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No CTAs yet.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((r) => (
            <div key={r.id} className="rounded-lg border p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="font-medium text-sm">{r.name}</div>
                  <div className="flex flex-wrap gap-1">
                    {r.lane && <Badge variant="outline" className="text-xs">{r.lane}</Badge>}
                    {r.funnel_stage && <Badge variant="secondary" className="text-xs">{r.funnel_stage}</Badge>}
                    {!r.active && <Badge variant="destructive" className="text-xs">inactive</Badge>}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="icon" onClick={() => copySnippet(r)} title="Copy snippet"><Copy className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => toggle(r)}>
                    {r.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => remove(r.id)}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="rounded-md border bg-muted/20 p-3 space-y-2">
                <div className="font-semibold text-sm">{r.headline}</div>
                {r.body && <div className="text-xs text-muted-foreground">{r.body}</div>}
                <Button variant={r.variant as any} size="sm" asChild>
                  <a href={r.button_href}>{r.button_label}</a>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
