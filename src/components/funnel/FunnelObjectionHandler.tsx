import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, Send } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";

interface Props {
  funnelName: string;
  productName: string;
}

export default function FunnelObjectionHandler({ funnelName, productName }: Props) {
  const [concern, setConcern] = useState("");
  const [asked, setAsked] = useState(false);
  const { response, loading, error, generate } = useAIInsight();

  const handleAsk = () => {
    if (!concern.trim()) return;
    setAsked(true);
    generate("funnel-objection", concern, { funnelName, productName });
  };

  return (
    <Card className="border-accent/15 bg-accent/5">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-accent" />
          <p className="text-sm font-semibold">Have a question or concern?</p>
        </div>

        {!asked ? (
          <div className="flex gap-2">
            <Input
              value={concern}
              onChange={(e) => setConcern(e.target.value)}
              placeholder="What's holding you back?"
              className="text-sm h-9"
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            />
            <Button onClick={handleAsk} disabled={!concern.trim()} size="sm" className="shrink-0">
              <Send className="w-3 h-3" />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {loading && !response && (
              <div className="flex items-center gap-2 text-accent">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="text-xs">Thinking...</span>
              </div>
            )}
            {(response || loading) && (
              <div className="prose prose-sm max-w-none text-sm text-muted-foreground">
                <ReactMarkdown>{response}</ReactMarkdown>
                {loading && <span className="inline-block w-2 h-3 bg-accent/60 animate-pulse ml-0.5" />}
              </div>
            )}
            {error && <p className="text-xs text-destructive">{error}</p>}
            {!loading && response && (
              <button onClick={() => { setAsked(false); setConcern(""); }} className="text-xs text-muted-foreground hover:text-foreground">
                Ask another question
              </button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
