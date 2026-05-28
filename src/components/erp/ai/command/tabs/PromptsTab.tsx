import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PromptRow } from "../shared/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ApprovalBadge } from "../shared/ApprovalBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function PromptsTab() {
  const [list, setList] = useState<PromptRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [tool, setTool] = useState<string>("all");

  useEffect(() => {
    supabase.from("ai_prompts").select("*").order("title").then(({ data }) => {
      setList((data as PromptRow[]) || []);
      setLoading(false);
    });
  }, []);

  const tools = useMemo(() => Array.from(new Set(list.map((p) => p.tool))), [list]);
  const filtered = list.filter((p) => {
    if (tool !== "all" && p.tool !== tool) return false;
    if (q && !`${p.title} ${p.prompt_text} ${p.workspace || ""}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  const copy = async (p: PromptRow) => {
    await navigator.clipboard.writeText(p.prompt_text);
    toast({ title: "Prompt copied", description: p.title });
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap items-center">
        <Input placeholder="Search prompts..." value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" />
        <Button size="sm" variant={tool === "all" ? "default" : "outline"} onClick={() => setTool("all")}>All</Button>
        {tools.map((t) => (
          <Button key={t} size="sm" variant={tool === t ? "default" : "outline"} onClick={() => setTool(t)}>{t}</Button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">{[...Array(4)].map((_, i) => <Skeleton key={i} className="h-48" />)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-sm text-muted-foreground">No prompts match.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {filtered.map((p) => (
            <Card key={p.id} className="bg-card/60">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-sm font-heading">{p.title}</CardTitle>
                  <ApprovalBadge level={p.approval_level} short />
                </div>
                <div className="flex gap-1.5 mt-1.5 flex-wrap">
                  <Badge variant="secondary" className="text-[10px]">{p.tool}</Badge>
                  {p.workspace && <Badge variant="outline" className="text-[10px]">{p.workspace}</Badge>}
                  {p.output_format && <Badge variant="outline" className="text-[10px]">{p.output_format}</Badge>}
                </div>
              </CardHeader>
              <CardContent>
                <pre className="whitespace-pre-wrap text-xs text-muted-foreground bg-muted/40 rounded p-2 border border-border/40 max-h-40 overflow-auto">
{p.prompt_text}
                </pre>
                {p.notes && <p className="text-[11px] text-amber-200/70 mt-2">{p.notes}</p>}
                <Button size="sm" variant="outline" className="text-xs gap-1.5 mt-2" onClick={() => copy(p)}>
                  <Copy className="w-3 h-3" /> Copy prompt
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
