import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Users, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Props {
  seedResultId?: string;
  seedName?: string;
  onAdoptResults?: (people: any[]) => void;
}

export function LookalikesButton({ seedResultId, seedName, onAdoptResults }: Props) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [people, setPeople] = useState<any[]>([]);
  const [filtersUsed, setFiltersUsed] = useState<any>(null);

  const find = async () => {
    if (!seedResultId) return;
    setOpen(true);
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-find-lookalikes", {
        body: { seed_result_id: seedResultId, per_page: 25 },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setPeople(data.lookalikes || []);
      setFiltersUsed(data.filters_used);
    } catch (e) {
      toast({ title: "Lookalike search failed", description: (e as Error).message, variant: "destructive" });
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button size="sm" variant="ghost" className="h-7 text-xs gap-1" onClick={find} disabled={!seedResultId}>
        <Users className="w-3 h-3" /> Lookalikes
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Lookalikes for {seedName || "seed prospect"}</DialogTitle>
            <DialogDescription>Apollo people who match the seed's title, seniority, industry, and company size.</DialogDescription>
          </DialogHeader>
          {loading && <div className="text-center py-8 text-muted-foreground text-sm"><Loader2 className="w-4 h-4 animate-spin inline mr-2" /> Searching Apollo…</div>}
          {!loading && (
            <>
              {filtersUsed && (
                <div className="text-[10px] text-muted-foreground bg-muted/30 rounded p-2 font-mono">
                  {Object.entries(filtersUsed).filter(([k]) => !["page", "per_page"].includes(k)).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join(" · ")}
                </div>
              )}
              <div className="max-h-96 overflow-y-auto rounded-md border border-border">
                {people.length === 0 ? (
                  <div className="text-center py-8 text-sm text-muted-foreground">No lookalikes found.</div>
                ) : (
                  <ul className="divide-y divide-border">
                    {people.map((p, i) => (
                      <li key={i} className="p-2 text-xs">
                        <div className="font-medium">{p.name}</div>
                        <div className="text-muted-foreground">{p.title} · {p.organization?.name}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              {onAdoptResults && people.length > 0 && (
                <Button onClick={() => { onAdoptResults(people); setOpen(false); }} className="bg-amber-500 hover:bg-amber-600 text-black">
                  Add {people.length} to results
                </Button>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
