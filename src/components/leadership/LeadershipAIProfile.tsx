import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2, RotateCcw } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";

interface Props {
  categoryScores: Record<string, { score: number; max: number }>;
  totalScore: number;
  maxScore: number;
  level: string;
}

export default function LeadershipAIProfile({ categoryScores, totalScore, maxScore, level }: Props) {
  const [started, setStarted] = useState(false);
  const { response, loading, error, generate, reset } = useAIInsight();

  const handleGenerate = () => {
    setStarted(true);
    const breakdown = Object.entries(categoryScores)
      .map(([cat, { score, max }]) => `${cat}: ${Math.round((score / max) * 100)}%`)
      .join(", ");
    generate("leadership-profile",
      `Generate my Leadership DNA narrative. Level: ${level}. Score: ${totalScore}/${maxScore}. Categories: ${breakdown}`,
      { categoryScores, level }
    );
  };

  if (!started) {
    return (
      <Button onClick={handleGenerate} variant="outline" size="sm" className="border-accent/30 text-accent hover:bg-accent/10 mt-4">
        <Sparkles className="w-4 h-4 mr-2" /> Generate My Leadership DNA Profile
      </Button>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
      <Card className="border-accent/20 bg-accent/5">
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-accent" />
            <h4 className="font-heading font-bold text-sm">Your Leadership DNA</h4>
          </div>

          {loading && !response && (
            <div className="flex items-center gap-2 text-accent">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span className="text-xs font-body">Crafting your leadership narrative...</span>
            </div>
          )}

          {(response || loading) && (
            <div className="prose prose-sm max-w-none text-muted-foreground font-body">
              <ReactMarkdown>{response}</ReactMarkdown>
              {loading && <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />}
            </div>
          )}

          {error && <p className="text-xs text-destructive">{error}</p>}

          {!loading && response && (
            <Button onClick={() => { reset(); setStarted(false); }} variant="ghost" size="sm" className="mt-3 text-muted-foreground text-xs">
              <RotateCcw className="w-3 h-3 mr-1" /> Regenerate
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
