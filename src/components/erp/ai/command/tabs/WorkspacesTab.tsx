import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { WorkspaceRow } from "../shared/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Briefcase } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const accentMap: Record<string, string> = {
  gold: "border-amber-400/40 text-amber-300",
  teal: "border-teal-400/40 text-teal-300",
  sky: "border-sky-400/40 text-sky-300",
  amber: "border-amber-400/40 text-amber-300",
  rose: "border-rose-400/40 text-rose-300",
};

export function WorkspacesTab() {
  const [list, setList] = useState<WorkspaceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("ai_workspaces").select("*").order("sort_order").then(({ data }) => {
      setList(((data as unknown) as WorkspaceRow[]) || []);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">{[...Array(5)].map((_, i) => <Skeleton key={i} className="h-64" />)}</div>;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Each brand has its own recommended AI flow. Match the tool to the task, and respect the warnings.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {list.map((w) => {
          const accent = accentMap[w.accent_color] || accentMap.gold;
          return (
            <Card key={w.id} className={cn("border bg-card/60", accent.split(" ").find((c) => c.startsWith("border-")))}>
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Briefcase className={cn("w-4 h-4", accent.split(" ").find((c) => c.startsWith("text-")))} />
                  <CardTitle className="text-base font-heading">{w.name}</CardTitle>
                </div>
                <p className="text-xs text-muted-foreground mt-1">{w.purpose}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="text-xs font-semibold text-foreground mb-2">Recommended AI flow</div>
                  <ul className="space-y-1.5">
                    {w.recommended_workflow.map((r, i) => (
                      <li key={i} className="text-xs text-muted-foreground">
                        <span className="text-foreground font-medium">{r.tool}:</span> {r.usage}
                      </li>
                    ))}
                  </ul>
                </div>
                {w.warning_text && (
                  <div className="flex gap-2 text-xs text-amber-200 bg-amber-500/5 border border-amber-500/30 rounded p-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{w.warning_text}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
