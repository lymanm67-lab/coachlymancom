import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { FlaskConical, Plus, Trash2, Play, CheckCircle, Clock, AlertTriangle, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Hypothesis {
  id: string;
  hypothesis: string;
  variable: string;
  control: string;
  challenger: string;
  successMetric: string;
  successThreshold: string;
  testDuration: number;
  status: "draft" | "running" | "completed" | "inconclusive";
  winner: string;
  result: string;
  nextRecommendation: string;
}

const VARIABLES = [
  "Headline", "Ad Copy", "CTA Button", "Image/Creative", "Audience Segment",
  "Offer", "Landing Page", "Budget/Bid", "Placement", "Ad Format",
];

const METRICS = [
  "Click-Through Rate (CTR)", "Conversion Rate", "Cost Per Lead (CPL)",
  "Cost Per Click (CPC)", "Cost Per Acquisition (CPA)", "Return on Ad Spend (ROAS)",
  "Lead Quality Score", "Booking Rate",
];

function createEmptyHypothesis(): Hypothesis {
  return {
    id: crypto.randomUUID(),
    hypothesis: "",
    variable: "",
    control: "",
    challenger: "",
    successMetric: "",
    successThreshold: "",
    testDuration: 7,
    status: "draft",
    winner: "",
    result: "",
    nextRecommendation: "",
  };
}

export function HypothesisTestingSection({ draft }: SectionProps) {
  const [tests, setTests] = useState<Hypothesis[]>(() => {
    const stored = localStorage.getItem(`hypotheses-${draft.id}`);
    return stored ? JSON.parse(stored) : [createEmptyHypothesis()];
  });
  const [generatingAI, setGeneratingAI] = useState(false);

  const save = (updated: Hypothesis[]) => {
    setTests(updated);
    localStorage.setItem(`hypotheses-${draft.id}`, JSON.stringify(updated));
  };

  const addTest = () => save([...tests, createEmptyHypothesis()]);

  const removeTest = (id: string) => {
    if (tests.length === 1) return;
    save(tests.filter(t => t.id !== id));
  };

  const updateTest = (id: string, field: keyof Hypothesis, value: any) => {
    save(tests.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const generateAIHypothesis = async () => {
    setGeneratingAI(true);
    try {
      const prompt = `Generate 3 smart A/B test hypotheses for this ad campaign. Return JSON array.

Campaign: ${draft.strategy.campaignName || "Untitled"}
Platform: ${draft.strategy.platformChoice || "Meta Ads"}
Objective: ${draft.strategy.objective || "Lead Generation"}
Offer: ${draft.messaging.offerTitle || "Not specified"}
Audience: ${draft.audience.primaryAudience || "Not specified"}
Current CTA: ${draft.messaging.cta || "Not specified"}

Each hypothesis object: { hypothesis, variable, control, challenger, successMetric, successThreshold, testDuration (days), nextRecommendation }

Return ONLY the JSON array.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "[]";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const newTests: Hypothesis[] = parsed.map((p: any) => ({
          ...createEmptyHypothesis(),
          hypothesis: p.hypothesis || "",
          variable: p.variable || "",
          control: p.control || "",
          challenger: p.challenger || "",
          successMetric: p.successMetric || "",
          successThreshold: p.successThreshold || "",
          testDuration: p.testDuration || 7,
          nextRecommendation: p.nextRecommendation || "",
        }));
        save([...tests, ...newTests]);
        toast.success(`Generated ${newTests.length} test hypotheses`);
      }
    } catch (err) {
      toast.error("AI generation failed: " + (err as Error).message);
    } finally {
      setGeneratingAI(false);
    }
  };

  const activeTests = tests.filter(t => t.status === "running").length;
  const completedTests = tests.filter(t => t.status === "completed").length;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FlaskConical className="w-5 h-5 text-primary" /> Hypothesis & Testing Framework
          </CardTitle>
          <CardDescription>
            Stop guessing. Every campaign change should test a clear hypothesis with measurable outcomes.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Stats */}
          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="gap-1 text-xs">
              {tests.length} Test{tests.length !== 1 ? "s" : ""}
            </Badge>
            {activeTests > 0 && (
              <Badge className="bg-blue-500/10 text-blue-600 text-xs gap-1">
                <Play className="w-3 h-3" /> {activeTests} Running
              </Badge>
            )}
            {completedTests > 0 && (
              <Badge className="bg-green-500/10 text-green-600 text-xs gap-1">
                <CheckCircle className="w-3 h-3" /> {completedTests} Completed
              </Badge>
            )}
          </div>

          {/* AI generate */}
          <Button variant="outline" size="sm" className="text-xs gap-1" onClick={generateAIHypothesis} disabled={generatingAI}>
            {generatingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            AI Generate Test Ideas
          </Button>

          {/* Test cards */}
          {tests.map((test, idx) => (
            <Card key={test.id} className={`border ${test.status === "running" ? "border-blue-500/30" : test.status === "completed" ? "border-green-500/30" : "border-border"}`}>
              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-muted-foreground">TEST #{idx + 1}</span>
                    <Select value={test.status} onValueChange={v => updateTest(test.id, "status", v)}>
                      <SelectTrigger className="h-6 w-28 text-[10px]"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="draft" className="text-xs">📝 Draft</SelectItem>
                        <SelectItem value="running" className="text-xs">▶️ Running</SelectItem>
                        <SelectItem value="completed" className="text-xs">✅ Completed</SelectItem>
                        <SelectItem value="inconclusive" className="text-xs">❓ Inconclusive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => removeTest(test.id)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>

                {/* Hypothesis */}
                <div className="space-y-1">
                  <Label className="text-xs font-medium">Hypothesis</Label>
                  <Textarea
                    value={test.hypothesis}
                    onChange={e => updateTest(test.id, "hypothesis", e.target.value)}
                    placeholder="If we change [X] from [A] to [B], then [metric] will improve by [amount] because [reason]..."
                    className="text-xs min-h-[60px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Variable Being Tested</Label>
                    <Select value={test.variable} onValueChange={v => updateTest(test.id, "variable", v)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        {VARIABLES.map(v => <SelectItem key={v} value={v} className="text-xs">{v}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Success Metric</Label>
                    <Select value={test.successMetric} onValueChange={v => updateTest(test.id, "successMetric", v)}>
                      <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                      <SelectContent>
                        {METRICS.map(m => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">🅰️ Control Version</Label>
                    <Input value={test.control} onChange={e => updateTest(test.id, "control", e.target.value)} placeholder="Current version..." className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">🅱️ Challenger Version</Label>
                    <Input value={test.challenger} onChange={e => updateTest(test.id, "challenger", e.target.value)} placeholder="New version..." className="h-8 text-xs" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Success Threshold</Label>
                    <Input value={test.successThreshold} onChange={e => updateTest(test.id, "successThreshold", e.target.value)} placeholder="e.g., 15% improvement" className="h-8 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Test Duration (days)</Label>
                    <Input type="number" value={test.testDuration} onChange={e => updateTest(test.id, "testDuration", parseInt(e.target.value) || 7)} className="h-8 text-xs" />
                  </div>
                </div>

                {test.status === "completed" && (
                  <div className="space-y-2 pt-2 border-t">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-xs">Winner</Label>
                        <Select value={test.winner} onValueChange={v => updateTest(test.id, "winner", v)}>
                          <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="control" className="text-xs">🅰️ Control</SelectItem>
                            <SelectItem value="challenger" className="text-xs">🅱️ Challenger</SelectItem>
                            <SelectItem value="inconclusive" className="text-xs">❓ Inconclusive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Result Notes</Label>
                        <Input value={test.result} onChange={e => updateTest(test.id, "result", e.target.value)} placeholder="CTR improved by 23%..." className="h-8 text-xs" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Next Test Recommendation</Label>
                      <Input value={test.nextRecommendation} onChange={e => updateTest(test.id, "nextRecommendation", e.target.value)} placeholder="Now test the CTA button color..." className="h-8 text-xs" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}

          <Button variant="outline" size="sm" onClick={addTest} className="w-full text-xs gap-1">
            <Plus className="w-3 h-3" /> Add Another Test
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
