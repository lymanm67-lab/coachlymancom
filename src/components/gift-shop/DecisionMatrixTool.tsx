import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Grid3X3, X, Plus, Trash2, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

interface Criterion {
  id: string;
  name: string;
  weight: number; // 1-5
}

interface Option {
  id: string;
  name: string;
  scores: Record<string, number>; // criterion id -> score (1-5)
}

export default function DecisionMatrixTool({ subscriberId, onClose, onClaim }: Props) {
  const [step, setStep] = useState<"setup" | "score" | "results">("setup");
  const [decisionTitle, setDecisionTitle] = useState("");
  const [criteria, setCriteria] = useState<Criterion[]>([
    { id: "1", name: "Cost / Affordability", weight: 3 },
    { id: "2", name: "Impact / Value", weight: 4 },
    { id: "3", name: "Ease of Implementation", weight: 3 },
  ]);
  const [options, setOptions] = useState<Option[]>([
    { id: "a", name: "Option A", scores: {} },
    { id: "b", name: "Option B", scores: {} },
  ]);

  const addCriterion = () => {
    setCriteria([...criteria, { id: Date.now().toString(), name: "", weight: 3 }]);
  };
  const addOption = () => {
    setOptions([...options, { id: Date.now().toString(), name: "", scores: {} }]);
  };

  const getWeightedScore = (opt: Option) => {
    return criteria.reduce((sum, c) => {
      const score = opt.scores[c.id] || 0;
      return sum + score * c.weight;
    }, 0);
  };
  const maxPossible = criteria.reduce((sum, c) => sum + 5 * c.weight, 0);

  const sortedOptions = [...options].sort((a, b) => getWeightedScore(b) - getWeightedScore(a));
  const winner = sortedOptions[0];
  const winnerScore = getWeightedScore(winner);

  const handleResults = () => {
    setStep("results");
    if (subscriberId) {
      supabase.from("gift_shop_claims").insert({
        subscriber_id: subscriberId,
        gift_id: "decision_matrix_tool",
        gift_title: "Decision Matrix Tool",
        category: "personal",
      }).then(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-card border-b border-border/50 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Grid3X3 className="w-5 h-5 text-accent" />
            <span className="font-display font-bold text-sm">Decision Matrix Tool</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 md:p-8">
          <AnimatePresence mode="wait">
            {step === "setup" && (
              <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center mb-4">
                  <h2 className="font-display text-2xl font-bold text-foreground mb-2">Set Up Your Decision</h2>
                  <p className="text-sm text-muted-foreground">Define what you're deciding, your criteria, and your options.</p>
                </div>

                <div>
                  <Label className="text-sm font-medium">What decision are you making?</Label>
                  <Input value={decisionTitle} onChange={e => setDecisionTitle(e.target.value)} placeholder="e.g. Which coaching program should I join?" className="mt-1" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium">Criteria (what matters to you)</Label>
                    <Button variant="ghost" size="sm" onClick={addCriterion} className="text-xs gap-1"><Plus className="w-3 h-3" /> Add</Button>
                  </div>
                  <div className="space-y-3">
                    {criteria.map((c, i) => (
                      <div key={c.id} className="flex items-center gap-3">
                        <Input
                          value={c.name}
                          onChange={e => {
                            const next = [...criteria];
                            next[i].name = e.target.value;
                            setCriteria(next);
                          }}
                          placeholder="Criterion name"
                          className="flex-1"
                        />
                        <div className="flex items-center gap-2 min-w-[120px]">
                          <Slider
                            value={[c.weight]}
                            onValueChange={([v]) => {
                              const next = [...criteria];
                              next[i].weight = v;
                              setCriteria(next);
                            }}
                            min={1} max={5} step={1}
                            className="flex-1"
                          />
                          <span className="text-xs text-muted-foreground w-4">{c.weight}</span>
                        </div>
                        {criteria.length > 2 && (
                          <button onClick={() => setCriteria(criteria.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <Label className="text-sm font-medium">Options to compare</Label>
                    <Button variant="ghost" size="sm" onClick={addOption} className="text-xs gap-1"><Plus className="w-3 h-3" /> Add</Button>
                  </div>
                  <div className="space-y-2">
                    {options.map((o, i) => (
                      <div key={o.id} className="flex items-center gap-3">
                        <Input
                          value={o.name}
                          onChange={e => {
                            const next = [...options];
                            next[i].name = e.target.value;
                            setOptions(next);
                          }}
                          placeholder={`Option ${i + 1}`}
                          className="flex-1"
                        />
                        {options.length > 2 && (
                          <button onClick={() => setOptions(options.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <Button variant="hero" className="w-full" onClick={() => setStep("score")} disabled={!decisionTitle || criteria.some(c => !c.name) || options.some(o => !o.name)}>
                  Score Your Options <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </motion.div>
            )}

            {step === "score" && (
              <motion.div key="score" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="text-center mb-4">
                  <h2 className="font-display text-xl font-bold text-foreground mb-1">{decisionTitle}</h2>
                  <p className="text-sm text-muted-foreground">Rate each option on each criterion (1 = poor, 5 = excellent)</p>
                </div>

                <div className="space-y-6">
                  {options.map((opt, oi) => (
                    <Card key={opt.id}>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-foreground mb-3">{opt.name}</h4>
                        <div className="space-y-3">
                          {criteria.map(c => (
                            <div key={c.id} className="flex items-center gap-3">
                              <span className="text-sm text-muted-foreground flex-1 min-w-0 truncate">{c.name}</span>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map(score => (
                                  <button
                                    key={score}
                                    onClick={() => {
                                      const next = [...options];
                                      next[oi].scores[c.id] = score;
                                      setOptions(next);
                                    }}
                                    className={`w-8 h-8 rounded-lg text-xs font-semibold transition-all ${
                                      (opt.scores[c.id] || 0) >= score
                                        ? "bg-accent text-accent-foreground"
                                        : "bg-muted text-muted-foreground hover:bg-accent/20"
                                    }`}
                                  >
                                    {score}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep("setup")} className="flex-1">Back</Button>
                  <Button variant="hero" onClick={handleResults} className="flex-1">
                    See Results <ChevronRight className="ml-1 w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            )}

            {step === "results" && (
              <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                <div className="text-center">
                  <Badge className="bg-accent text-accent-foreground mb-3">Decision Analysis</Badge>
                  <h2 className="font-display text-2xl font-bold text-foreground mb-1">{decisionTitle}</h2>
                  <p className="text-muted-foreground">Based on your weighted criteria, here's the clear winner.</p>
                </div>

                <div className="space-y-3">
                  {sortedOptions.map((opt, i) => {
                    const score = getWeightedScore(opt);
                    const pct = maxPossible > 0 ? Math.round((score / maxPossible) * 100) : 0;
                    return (
                      <Card key={opt.id} className={i === 0 ? "border-accent/40 bg-accent/5" : ""}>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              {i === 0 && <span className="text-lg">🏆</span>}
                              <span className={`font-semibold ${i === 0 ? "text-accent" : "text-foreground"}`}>{opt.name}</span>
                            </div>
                            <span className="font-display text-lg font-bold">{pct}%</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${pct}%` }}
                              transition={{ duration: 0.8, delay: i * 0.15 }}
                              className={`h-full rounded-full ${i === 0 ? "bg-accent" : "bg-muted-foreground/30"}`}
                            />
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                <Card className="bg-muted/50">
                  <CardContent className="p-5">
                    <h4 className="font-semibold text-foreground text-sm mb-2">💡 Recommendation</h4>
                    <p className="text-sm text-muted-foreground">
                      Based on your weighted analysis, <strong className="text-foreground">{winner?.name}</strong> scores highest with{" "}
                      {maxPossible > 0 ? Math.round((winnerScore / maxPossible) * 100) : 0}% alignment to your criteria. Move forward with confidence.
                    </p>
                  </CardContent>
                </Card>

                <div className="flex flex-wrap gap-3 justify-center">
                  <Button variant="hero" onClick={() => { onClaim(); onClose(); }}>
                    Save My Decision <ChevronRight className="ml-1 w-4 h-4" />
                  </Button>
                  <Button variant="outline" onClick={() => { setStep("setup"); setOptions(options.map(o => ({ ...o, scores: {} }))); }}>
                    <RotateCcw className="mr-2 w-4 h-4" /> Start Over
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
