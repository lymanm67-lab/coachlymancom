import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CampaignDraft } from "./types";
import { supabase } from "@/integrations/supabase/client";
import { Bot, Sparkles, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Props {
  insight: string;
  loading: boolean;
  draft: CampaignDraft;
  currentSection: number;
  setAiInsight: (v: string) => void;
  setAiLoading: (v: boolean) => void;
}

const SECTION_PROMPTS: Record<number, string> = {
  1: "Based on the campaign strategy, summarize: the campaign goal, the offer, the main CTA, the likely best ad platform (Meta/Google/LinkedIn), and the recommended campaign type. Be specific and actionable for a founder or entrepreneur running this themselves.",
  2: "Convert the audience inputs into: audience summary, ideal customer profile, pain point summary, trust triggers, messaging opportunities, and a recommended targeting approach by platform. Frame this for a founder selling to their market.",
  3: "Generate: one sentence campaign promise, three hook options, three headline options, two body copy options, one CTA recommendation, common objections with responses, and recommended tone. Tailor for an entrepreneur promoting their offer.",
  4: "Provide creative direction: script suggestions, visual concept suggestions, ad structure recommendations, asset requirements list, and flag any missing creative elements. Keep it practical for a founder creating assets themselves.",
  7: "Recommend: basic test budget structure, budget split by audience, budget split by campaign type, test period guidance, and realistic early-stage benchmark expectations. Frame for an entrepreneur with a limited budget who needs profitable results fast.",
  8: "Act as a campaign simulator copilot for an entrepreneur. Review the simulator inputs and: explain what each setting means in plain language, recommend best options based on campaign goal, warn if audience is too broad/narrow, warn if budget is too small, warn if CTA is weak, warn if creative doesn't match placement, warn if tracking is incomplete, and provide a readiness score out of 100.",
  9: "Review message match across: ad promise, landing page, thank you page, follow-up email, booking page, and final CTA. Flag any missing elements or weak message matches. Frame advice for a founder-led funnel.",
  10: "Create a tracking readiness checklist showing: ready items, incomplete items, and missing critical setup. Include specific recommendations a non-technical founder can implement.",
  11: "Perform a pre-launch review. Identify what's ready, what needs attention, and what's blocking launch. Give a launch readiness score out of 100. Frame as a final check for an entrepreneur about to spend real money.",
  14: "Based on all campaign data, provide: what's likely to work, potential risks, what to test first, scaling recommendations, and a 7-day post-launch review plan. Focus on profit-oriented decisions for a small business owner.",
};

export function AiInsightPanel({ insight, loading, draft, currentSection, setAiInsight, setAiLoading }: Props) {
  const getAiInsight = async () => {
    setAiLoading(true);
    setAiInsight("");

    const sectionPrompt = SECTION_PROMPTS[currentSection] || "Analyze the current campaign data and provide actionable recommendations for this section.";

    const draftSummary = JSON.stringify({
      mode: draft.mode,
      simulatorMode: draft.simulatorMode,
      strategy: draft.strategy,
      audience: draft.audience,
      messaging: draft.messaging,
      creative: draft.creative,
      budget: draft.budget,
      simulator: draft.simulator,
      funnel: draft.funnel,
      tracking: draft.tracking,
    }, null, 2);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/campaign-ai-advisor`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          messages: [
            { role: "user", content: `Here is the campaign draft data:\n\n${draftSummary}\n\n${sectionPrompt}` }
          ],
        }),
      });

      if (!response.ok || !response.body) {
        if (response.status === 429) { setAiInsight("⚠️ Rate limit reached. Please wait a moment and try again."); setAiLoading(false); return; }
        if (response.status === 402) { setAiInsight("⚠️ AI credits needed. Please add funds in Settings → Workspace → Usage."); setAiLoading(false); return; }
        throw new Error("Failed to get AI insight");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        let newlineIndex: number;
        while ((newlineIndex = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, newlineIndex);
          buffer = buffer.slice(newlineIndex + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (line.startsWith(":") || line.trim() === "") continue;
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6).trim();
          if (jsonStr === "[DONE]") break;
          try {
            const parsed = JSON.parse(jsonStr);
            const content = parsed.choices?.[0]?.delta?.content;
            if (content) { full += content; setAiInsight(full); }
          } catch { buffer = line + "\n" + buffer; break; }
        }
      }
    } catch (err) {
      setAiInsight("Unable to get AI insight right now. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <Card className="border-accent/20 sticky top-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Bot className="w-4 h-4 text-accent" />
            AI Campaign Advisor
          </CardTitle>
          <Button size="sm" variant="outline" onClick={getAiInsight} disabled={loading} className="h-7 text-xs gap-1">
            {loading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            {loading ? "Analyzing..." : "Get AI Insight"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {insight ? (
          <div className="prose prose-sm prose-invert max-w-none text-sm text-foreground">
            <ReactMarkdown>{insight}</ReactMarkdown>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Bot className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-xs">Click "Get AI Insight" for strategic recommendations tailored to your business.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
