import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Globe, Loader2, ExternalLink, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAIRouter } from "@/hooks/useAIRouter";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

interface Props {
  topic: string;
  buttonLabel?: string;
}

export const LiveTrendsDialog = ({ topic, buttonLabel = "Live Trends (Perplexity)" }: Props) => {
  const [open, setOpen] = useState(false);
  const [recency, setRecency] = useState<"day" | "week" | "month" | "year">("week");
  const { response, citations, loading, error, generate, reset } = useAIRouter();

  const run = async () => {
    if (!topic.trim()) {
      toast.error("Set a topic/profile first");
      return;
    }
    try {
      await generate({
        provider: "perplexity",
        model: "sonar",
        search_recency_filter: recency,
        system: "You are a content strategy researcher. Find what is currently trending, viral, or being discussed. Return a concise briefing with: 1) Top 3-5 trending stories or angles, 2) Why each is gaining traction, 3) A specific content response opportunity for our brand. Cite sources.",
        messages: [{ role: "user", content: `Topic / niche: ${topic}\n\nWhat is trending or going viral right now in this space? What content opportunities exist?` }],
      });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Research failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="gap-1.5">
          <Globe className="w-3.5 h-3.5" /> {buttonLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-sky-400" /> Live Web Trend Research
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs text-muted-foreground">Topic:</span>
          <span className="text-xs font-medium px-2 py-1 rounded bg-muted">{topic}</span>
          <Select value={recency} onValueChange={(v) => setRecency(v as typeof recency)}>
            <SelectTrigger className="h-8 text-xs w-32 ml-auto"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Past day</SelectItem>
              <SelectItem value="week">Past week</SelectItem>
              <SelectItem value="month">Past month</SelectItem>
              <SelectItem value="year">Past year</SelectItem>
            </SelectContent>
          </Select>
          <Button size="sm" onClick={run} disabled={loading} className="gap-1.5">
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Research
          </Button>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}
        {!response && !loading && !error && (
          <p className="text-sm text-muted-foreground italic">
            Click Research to pull live trending stories and content opportunities from the web.
          </p>
        )}
        {response && (
          <div className="prose prose-sm prose-invert max-w-none">
            <ReactMarkdown>{response}</ReactMarkdown>
          </div>
        )}
        {citations.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-semibold mb-2 text-muted-foreground">Sources</p>
            <ul className="space-y-1">
              {citations.map((url, i) => (
                <li key={i}>
                  <a href={url} target="_blank" rel="noreferrer"
                     className="text-xs text-primary hover:underline flex items-start gap-1">
                    <ExternalLink className="w-3 h-3 mt-0.5 shrink-0" />
                    <span className="break-all">{url}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
