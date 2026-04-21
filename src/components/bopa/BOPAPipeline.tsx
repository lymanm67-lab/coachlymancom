import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { BOPAScoreBadge } from "./BOPAScoreBadge";
import { STAGES, STAGE_LABELS, type Opportunity, type Score } from "./types";

export const BOPAPipeline = ({ opps, scores, onChange }: {
  opps: Opportunity[]; scores: Record<string, Score>; onChange: () => void;
}) => {
  const { toast } = useToast();

  const move = async (oppId: string, stage: string) => {
    const { error } = await supabase.from("bopa_opportunities").update({ stage }).eq("id", oppId);
    if (error) toast({ title: "Move failed", description: error.message, variant: "destructive" });
    else onChange();
  };

  return (
    <div className="grid grid-flow-col auto-cols-[minmax(240px,1fr)] gap-3 overflow-x-auto pb-4">
      {STAGES.map((stage) => {
        const items = opps.filter((o) => o.stage === stage);
        return (
          <div key={stage} className="bg-card/30 border border-border/40 rounded-lg p-3 min-h-[300px]">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-sm">{STAGE_LABELS[stage]}</h4>
              <span className="text-xs text-muted-foreground">{items.length}</span>
            </div>
            <div className="space-y-2">
              {items.map((o) => (
                <div
                  key={o.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", o.id)}
                  className="bg-background/60 border border-border/40 rounded-md p-2 text-xs hover:border-primary/40 transition"
                >
                  <Link to={`/admin/bopa/opportunity/${o.id}`} className="font-medium text-foreground hover:text-primary block truncate">{o.name}</Link>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-muted-foreground capitalize">{o.platform_type.replace(/_/g, " ")}</span>
                    <BOPAScoreBadge total={scores[o.id]?.total ?? 0} />
                  </div>
                </div>
              ))}
            </div>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const id = e.dataTransfer.getData("text/plain");
                if (id) void move(id, stage);
              }}
              className="mt-2 border-2 border-dashed border-border/40 rounded text-center py-3 text-[10px] text-muted-foreground"
            >
              Drop here
            </div>
          </div>
        );
      })}
    </div>
  );
};
