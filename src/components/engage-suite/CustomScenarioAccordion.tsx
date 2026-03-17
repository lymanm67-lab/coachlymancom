import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2, MessageCircle, RotateCcw } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";
import ReactMarkdown from "react-markdown";

export default function CustomScenarioAccordion() {
  const [situation, setSituation] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { response, loading, error, generate, reset } = useAIInsight();

  const handleSubmit = () => {
    if (!situation.trim()) return;
    setSubmitted(true);
    generate("engage-scenario", situation);
  };

  const handleReset = () => {
    setSituation("");
    setSubmitted(false);
    reset();
  };

  return (
    <Card className="border-accent/30 bg-gradient-to-br from-accent/5 to-accent/[0.02] shadow-lg">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-accent/15">
            <MessageCircle className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-foreground">Describe Your Situation</h3>
            <p className="text-xs text-muted-foreground">Get a personalized AI diagnostic using the Dual-Tier AMO framework</p>
          </div>
        </div>

        {!submitted ? (
          <div className="space-y-3">
            <Textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="e.g., My team of 12 customer service reps has seen a 40% increase in turnover over the past quarter. Morale is low, and I'm getting complaints about micromanagement from the shift supervisors..."
              rows={4}
              className="bg-background/50 border-border/50 resize-none text-sm"
            />
            <Button
              onClick={handleSubmit}
              disabled={!situation.trim()}
              variant="hero"
              size="sm"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Analyze My Situation
            </Button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="p-3 rounded-lg bg-background/30 border border-border/30">
                <p className="text-xs text-muted-foreground mb-1">Your situation:</p>
                <p className="text-sm text-foreground/80">{situation}</p>
              </div>

              {loading && !response && (
                <div className="flex items-center gap-2 text-accent">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Analyzing through AMO framework...</span>
                </div>
              )}

              {(response || loading) && (
                <div className="prose prose-sm prose-invert max-w-none text-foreground/80">
                  <ReactMarkdown>{response}</ReactMarkdown>
                  {loading && <span className="inline-block w-2 h-4 bg-accent/60 animate-pulse ml-0.5" />}
                </div>
              )}

              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}

              {!loading && response && (
                <Button onClick={handleReset} variant="outline" size="sm" className="border-border/50">
                  <RotateCcw className="w-3 h-3 mr-1" /> Try Another Situation
                </Button>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
