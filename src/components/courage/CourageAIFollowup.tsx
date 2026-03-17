import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, Send } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";

interface Props {
  scores: { desired: number; likelihood: number; time: number; effort: number };
  overallScore: number;
  bandLabel: string;
  barriers: { letter: string; triggered: boolean }[];
}

export default function CourageAIFollowup({ scores, overallScore, bandLabel, barriers }: Props) {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState(false);
  const { response, loading, error, generate } = useAIInsight();

  const handleAsk = () => {
    if (!question.trim()) return;
    setAsked(true);
    generate("courage-followup", question, {
      scores,
      overallScore,
      bandLabel,
      triggeredBarriers: barriers.filter(b => b.triggered).map(b => b.letter),
    });
  };

  return (
    <Card className="border-violet-500/20 bg-violet-500/5">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-violet-400" />
          <h4 className="font-bold text-sm text-white">Ask Your AI Courage Coach</h4>
        </div>

        {!asked ? (
          <div className="flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What specific barrier am I facing? How do I overcome..."
              className="bg-white/5 border-white/10 text-white placeholder:text-white/30 text-sm h-10"
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
            />
            <Button onClick={handleAsk} disabled={!question.trim()} size="sm" className="bg-violet-500 hover:bg-violet-600 text-white shrink-0">
              <Send className="w-3 h-3" />
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="p-2 rounded bg-white/5 border border-white/10">
              <p className="text-xs text-white/50">{question}</p>
            </div>

            {loading && !response && (
              <div className="flex items-center gap-2 text-violet-400">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span className="text-xs">Coaching you through your barriers...</span>
              </div>
            )}

            {(response || loading) && (
              <div className="prose prose-sm prose-invert max-w-none text-white/70">
                <ReactMarkdown>{response}</ReactMarkdown>
                {loading && <span className="inline-block w-2 h-4 bg-violet-400/60 animate-pulse ml-0.5" />}
              </div>
            )}

            {error && <p className="text-xs text-red-400">{error}</p>}

            {!loading && response && (
              <Button onClick={() => { setAsked(false); setQuestion(""); }} variant="ghost" size="sm" className="text-white/30 hover:text-white/50 text-xs">
                Ask another question
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
