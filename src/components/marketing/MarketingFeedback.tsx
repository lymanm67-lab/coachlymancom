import { useFeedback } from "../marketing/hooks";
import { MessageSquare, Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const MarketingFeedback = () => {
  const { data: feedback, isLoading } = useFeedback();

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Feedback Analysis</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-powered analysis of customer feedback and objections</p>
        </div>
        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
          <Plus className="w-4 h-4" /> Submit Feedback
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>
      ) : !feedback?.length ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <MessageSquare className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground text-sm">No feedback entries yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedback.map((f) => (
            <div key={f.id} className="rounded-xl border border-border bg-card p-4">
              <p className="text-sm text-foreground">{f.content}</p>
              <p className="text-xs text-muted-foreground mt-2 capitalize">{f.feedback_type} · {f.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketingFeedback;
