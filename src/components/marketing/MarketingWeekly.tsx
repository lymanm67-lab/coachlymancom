import { useWeeklyPlans } from "../marketing/hooks";
import { Calendar, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const MarketingWeekly = () => {
  const { data: plans, isLoading } = useWeeklyPlans();

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Weekly Plans</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-generated weekly marketing priorities</p>
        </div>
        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
          <Plus className="w-4 h-4" /> Generate This Week
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : !plans?.length ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <Calendar className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No weekly plans yet. Generate your first one!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((p) => (
            <div key={p.id} className="rounded-xl border border-border bg-card p-5">
              <p className="font-heading text-sm font-bold text-foreground">Week of {new Date(p.week_start).toLocaleDateString()}</p>
              <p className="text-xs text-muted-foreground capitalize mt-1">Status: {p.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketingWeekly;
