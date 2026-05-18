import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Sparkles, Trash2, Copy, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

const LANES = ["coaching", "compliance", "sacred_greeks", "shared"] as const;

type Faq = {
  id: string;
  page_path: string;
  lane: string | null;
  question: string;
  answer: string;
  position: number;
  published: boolean;
};

export default function FaqBuilderTab() {
  const [rows, setRows] = useState<Faq[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [filterPath, setFilterPath] = useState("");
  const [gen, setGen] = useState({ page_path: "/", lane: "coaching", topic: "" });
  const [draft, setDraft] = useState({ page_path: "/", lane: "coaching", question: "", answer: "" });

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("seo_faqs")
      .select("*")
      .order("page_path")
      .order("position");
    if (error) toast.error(error.message);
    else setRows((data as any) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const addRow = async () => {
    if (!draft.question.trim() || !draft.answer.trim()) return toast.error("Question and answer required");
    const { error } = await supabase.from("seo_faqs").insert({
      page_path: draft.page_path,
      lane: draft.lane,
      question: draft.question,
      answer: draft.answer,
      position: rows.filter((r) => r.page_path === draft.page_path).length,
    });
    if (error) return toast.error(error.message);
    toast.success("FAQ added");
    setDraft({ ...draft, question: "", answer: "" });
    load();
  };

  const generate = async () => {
    if (!gen.topic.trim()) return toast.error("Add a topic / focus");
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("seo-faq-generate", {
        body: gen,
      });
      if (error) throw error;
      const items: { question: string; answer: string }[] = data?.faqs || [];
      if (!items.length) throw new Error("No FAQs returned");
      const startPos = rows.filter((r) => r.page_path === gen.page_path).length;
      const { error: insErr } = await supabase.from("seo_faqs").insert(
        items.map((f, i) => ({
          page_path: gen.page_path,
          lane: gen.lane,
          question: f.question,
          answer: f.answer,
          position: startPos + i,
        }))
      );
      if (insErr) throw insErr;
      toast.success(`${items.length} FAQs added`);
      load();
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setGenerating(false);
    }
  };

  const toggle = async (r: Faq) => {
    await supabase.from("seo_faqs").update({ published: !r.published }).eq("id", r.id);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this FAQ?")) return;
    await supabase.from("seo_faqs").delete().eq("id", id);
    load();
  };

  const copySchema = (path: string) => {
    const items = rows.filter((r) => r.page_path === path && r.published);
    const schema = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: items.map((i) => ({
        "@type": "Question",
        name: i.question,
        acceptedAnswer: { "@type": "Answer", text: i.answer },
      })),
    };
    navigator.clipboard.writeText(JSON.stringify(schema, null, 2));
    toast.success("FAQPage JSON-LD copied");
  };

  const filtered = filterPath
    ? rows.filter((r) => r.page_path.toLowerCase().includes(filterPath.toLowerCase()))
    : rows;
  const grouped = filtered.reduce<Record<string, Faq[]>>((acc, r) => {
    (acc[r.page_path] ||= []).push(r);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <div className="rounded-lg border p-4 space-y-3 bg-muted/30">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Sparkles className="w-4 h-4 text-primary" /> AI-generate FAQs (optimized for AI search engines)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <Input
            placeholder="/page-path"
            value={gen.page_path}
            onChange={(e) => setGen({ ...gen, page_path: e.target.value })}
          />
          <Select value={gen.lane} onValueChange={(v) => setGen({ ...gen, lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          <Input
            placeholder="Topic / focus keyword"
            value={gen.topic}
            onChange={(e) => setGen({ ...gen, topic: e.target.value })}
          />
        </div>
        <Button onClick={generate} disabled={generating} size="sm">
          {generating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
          Generate 6 FAQs
        </Button>
      </div>

      <div className="rounded-lg border p-4 space-y-3">
        <div className="text-sm font-medium">Add FAQ manually</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <Input placeholder="/page-path" value={draft.page_path} onChange={(e) => setDraft({ ...draft, page_path: e.target.value })} />
          <Select value={draft.lane} onValueChange={(v) => setDraft({ ...draft, lane: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {LANES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Input placeholder="Question" value={draft.question} onChange={(e) => setDraft({ ...draft, question: e.target.value })} />
        <Textarea placeholder="Answer (40-90 words ideal)" value={draft.answer} onChange={(e) => setDraft({ ...draft, answer: e.target.value })} rows={3} />
        <Button onClick={addRow} size="sm"><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      <div className="flex items-center gap-2">
        <Input placeholder="Filter by page path" value={filterPath} onChange={(e) => setFilterPath(e.target.value)} className="max-w-xs" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-muted-foreground" /></div>
      ) : Object.keys(grouped).length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">No FAQs yet.</div>
      ) : (
        Object.entries(grouped).map(([path, items]) => (
          <div key={path} className="rounded-lg border">
            <div className="flex items-center justify-between p-3 border-b bg-muted/30">
              <div className="font-mono text-sm">{path}</div>
              <Button variant="outline" size="sm" onClick={() => copySchema(path)}>
                <Copy className="w-3 h-3 mr-1" /> Copy FAQPage JSON-LD
              </Button>
            </div>
            <div className="divide-y">
              {items.map((r) => (
                <div key={r.id} className="p-3 flex items-start gap-3">
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {r.lane && <Badge variant="outline" className="text-xs">{r.lane}</Badge>}
                      {!r.published && <Badge variant="secondary" className="text-xs">unpublished</Badge>}
                    </div>
                    <div className="font-medium text-sm">{r.question}</div>
                    <div className="text-sm text-muted-foreground">{r.answer}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => toggle(r)} title={r.published ? "Unpublish" : "Publish"}>
                      {r.published ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => remove(r.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
