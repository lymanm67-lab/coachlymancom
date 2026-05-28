import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { WorkflowRow } from "../shared/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Copy, ChevronRight } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export function WorkflowsTab() {
  const [list, setList] = useState<WorkflowRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);

  const load = async () => {
    const { data } = await supabase.from("ai_workflows").select("*").order("name");
    setList(((data as unknown) as WorkflowRow[]) || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const clone = async (w: WorkflowRow) => {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast({ title: "Sign in required", variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("ai_workflows").insert({
      user_id: u.user.id,
      name: `${w.name} (My copy)`,
      workspace: w.workspace,
      description: w.description,
      steps: w.steps,
      recommended_agents: w.recommended_agents,
      approval_points: w.approval_points,
      output_assets: w.output_assets,
      is_template: false,
    });
    if (error) toast({ title: "Could not clone", description: error.message, variant: "destructive" });
    else {
      toast({ title: "Workflow cloned", description: "Saved to your custom workflows." });
      load();
    }
  };

  if (loading) return <div className="space-y-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-24" />)}</div>;

  const templates = list.filter((w) => w.is_template);
  const custom = list.filter((w) => !w.is_template);

  return (
    <div className="space-y-6">
      <section>
        <h3 className="text-sm font-heading font-semibold text-foreground mb-3">Workflow templates</h3>
        <div className="space-y-2">
          {templates.map((w) => (
            <Card key={w.id} className="bg-card/60">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <CardTitle className="text-sm font-heading">{w.name}</CardTitle>
                    <div className="flex gap-1.5 mt-1.5 flex-wrap">
                      {w.workspace && <Badge variant="outline" className="text-[10px]">{w.workspace}</Badge>}
                      {w.recommended_agents.map((a) => (
                        <Badge key={a} variant="secondary" className="text-[10px] font-normal">{a}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" className="text-xs" onClick={() => setOpen(open === w.id ? null : w.id)}>
                      <ChevronRight className={`w-3 h-3 transition-transform ${open === w.id ? "rotate-90" : ""}`} />
                      Steps
                    </Button>
                    <Button size="sm" variant="outline" className="text-xs gap-1.5" onClick={() => clone(w)}>
                      <Copy className="w-3 h-3" /> Clone
                    </Button>
                  </div>
                </div>
              </CardHeader>
              {open === w.id && (
                <CardContent className="pt-0">
                  {w.description && <p className="text-xs text-muted-foreground mb-3">{w.description}</p>}
                  <ol className="space-y-1.5 text-xs text-muted-foreground list-decimal list-inside">
                    {w.steps.map((s, i) => (
                      <li key={i}>
                        <span className="text-foreground font-medium">{s.step}</span>
                        <span className="text-amber-300/80"> — {s.agent}</span>
                        <span className="text-muted-foreground"> → {s.output}</span>
                      </li>
                    ))}
                  </ol>
                  {w.approval_points.length > 0 && (
                    <div className="mt-3 text-xs text-amber-200/80">
                      Approval points: {w.approval_points.join(", ")}
                    </div>
                  )}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </section>

      {custom.length > 0 && (
        <section>
          <h3 className="text-sm font-heading font-semibold text-foreground mb-3">Your custom workflows</h3>
          <div className="space-y-2">
            {custom.map((w) => (
              <Card key={w.id} className="bg-card/60 border-amber-400/30">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-heading">{w.name}</CardTitle>
                  <div className="text-xs text-muted-foreground mt-1">{w.steps.length} steps · {w.workspace || "no workspace"}</div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
