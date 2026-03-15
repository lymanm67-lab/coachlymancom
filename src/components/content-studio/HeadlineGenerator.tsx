import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Copy, Check, TrendingUp, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface HeadlineVariant {
  headline: string;
  predictedCTR: number;
  emotionTrigger: string;
  style: string;
  reason: string;
}

interface HeadlineGeneratorProps {
  topic?: string;
  targetKeyword?: string;
  category?: string;
}

export function HeadlineGenerator({ topic, targetKeyword, category }: HeadlineGeneratorProps) {
  const [inputTopic, setInputTopic] = useState(topic || "");
  const [variants, setVariants] = useState<HeadlineVariant[]>([]);
  const [generating, setGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const generate = async () => {
    if (!inputTopic.trim()) {
      toast.error("Enter a topic first");
      return;
    }
    setGenerating(true);
    setVariants([]);
    try {
      const prompt = `Generate exactly 5 headline variants for this blog post topic. Predict the Click-Through Rate (CTR) percentage for each based on copywriting best practices.

TOPIC: ${inputTopic}
TARGET KEYWORD: ${targetKeyword || "not specified"}
CATEGORY: ${category || "General"}

Return a JSON array of 5 objects:
- headline: the headline text (max 70 characters for SEO)
- predictedCTR: number 1-15 representing estimated CTR percentage
- emotionTrigger: one of "curiosity", "urgency", "fear", "aspiration", "authority", "social_proof"
- style: one of "how-to", "listicle", "question", "statement", "story", "contrarian"
- reason: 1 sentence explaining why this headline works

Order by predicted CTR descending. Return ONLY the JSON array.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "[]";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        setVariants(parsed);
        toast.success(`Generated ${parsed.length} headline variants`);
      }
    } catch (err) {
      toast.error("Generation failed: " + (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const copyHeadline = (headline: string, idx: number) => {
    navigator.clipboard.writeText(headline);
    setCopiedIdx(idx);
    toast.success("Headline copied!");
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const ctrColor = (ctr: number) =>
    ctr >= 8 ? "text-green-600" : ctr >= 5 ? "text-amber-600" : "text-muted-foreground";

  const ctrBg = (ctr: number) =>
    ctr >= 8 ? "bg-green-500" : ctr >= 5 ? "bg-amber-500" : "bg-muted-foreground";

  const emotionEmoji: Record<string, string> = {
    curiosity: "🤔", urgency: "⏰", fear: "😰", aspiration: "🌟", authority: "🎓", social_proof: "👥",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="w-5 h-5 text-primary" /> A/B Headline Generator
        </CardTitle>
        <CardDescription>
          Generate 5 headline variants with predicted CTR scores before publishing.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            value={inputTopic}
            onChange={e => setInputTopic(e.target.value)}
            placeholder="Enter topic or paste your current headline..."
            className="text-xs h-9"
          />
          <Button onClick={generate} disabled={generating} size="sm" className="shrink-0 gap-1">
            {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            Generate
          </Button>
        </div>

        {variants.length > 0 && (
          <div className="space-y-2">
            {variants.map((v, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border transition-colors ${i === 0 ? "border-green-500/30 bg-green-500/5" : "border-border"}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {i === 0 && <Badge className="bg-green-600 text-[9px] h-4">🏆 Top Pick</Badge>}
                      <Badge variant="outline" className="text-[9px] h-4">
                        {emotionEmoji[v.emotionTrigger] || "📝"} {v.emotionTrigger}
                      </Badge>
                      <Badge variant="secondary" className="text-[9px] h-4">{v.style}</Badge>
                    </div>
                    <p className="text-sm font-medium">{v.headline}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{v.reason}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {/* CTR bar */}
                    <div className="flex flex-col items-center min-w-[50px]">
                      <span className={`text-lg font-bold ${ctrColor(v.predictedCTR)}`}>
                        {v.predictedCTR}%
                      </span>
                      <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full rounded-full ${ctrBg(v.predictedCTR)}`} style={{ width: `${Math.min(v.predictedCTR * 7, 100)}%` }} />
                      </div>
                      <span className="text-[8px] text-muted-foreground">CTR</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => copyHeadline(v.headline, i)}
                    >
                      {copiedIdx === i ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
