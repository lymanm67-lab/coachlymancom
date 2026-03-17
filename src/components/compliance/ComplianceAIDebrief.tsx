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
  riskLevel: string;
}

export default function ComplianceAIDebrief({ categoryScores, totalScore, maxScore, riskLevel }: Props) {
  const [started, setStarted] = useState(false);
  const { response, loading, error, generate, reset } = useAIInsight();

  const handleGenerate = () => {
    setStarted(true);
    const weakAreas = Object.entries(categoryScores)
      .map(([cat, { score, max }]) => ({ category: cat, pct: Math.round((score / max) * 100) }))
      .sort((a, b) => a.pct - b.pct);

    generate("compliance-debrief", 
      `My compliance scorecard results: Total ${totalScore}/${maxScore} (${riskLevel}). Category breakdown: ${weakAreas.map(w => `${w.category}: ${w.pct}%`).join(", ")}. Generate my personalized action plan.`,
      { categoryScores, riskLevel }
    );
  };

  if (!started) {
    return (
      <Card className="border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
        <CardContent className="p-6 text-center">
          <Sparkles className="w-8 h-8 text-accent mx-auto mb-3" />
          <h3 className="font-heading text-lg font-bold text-white mb-2">Get Your AI Action Plan</h3>
          <p className="text-white/50 text-sm font-body mb-4">
            Based on your scores, our AI will create a personalized 30/60/90-day compliance improvement plan.
          </p>
          <Button onClick={handleGenerate} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold">
            <Sparkles className="w-4 h-4 mr-2" /> Generate My Plan
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      <Card className="border-accent/20 bg-white/5 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-accent" />
            <h3 className="font-heading text-lg font-bold text-white">Your Personalized Action Plan</h3>
          </div>

          {loading && !response && (
            <div className="flex items-center gap-2 text-accent">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm font-body">Analyzing your compliance gaps...</span>
            </div>
          )}

          {(response || loading) && (
            <div className="prose prose-sm prose-invert max-w-none text-white/70 font-body">
              <ReactMarkdown>{response}</ReactMarkdown>
              {loading && <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />}
            </div>
          )}

          {error && <p className="text-sm text-red-400">{error}</p>}

          {!loading && response && (
            <Button onClick={() => { reset(); setStarted(false); }} variant="ghost" size="sm" className="mt-4 text-white/40 hover:text-white/70">
              <RotateCcw className="w-3 h-3 mr-1" /> Regenerate
            </Button>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
