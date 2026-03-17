import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Loader2, Swords, ArrowRight } from "lucide-react";
import { useAIInsight } from "@/hooks/useAIInsight";

interface GeneratedScenario {
  title: string;
  setup: string;
  context: string;
  choices: { text: string; type: "fight" | "flight" | "reframe" }[];
  idealResponse: string;
}

interface Props {
  onScenarioGenerated: (scenario: GeneratedScenario) => void;
}

export default function RejectionScenarioBuilder({ onScenarioGenerated }: Props) {
  const [description, setDescription] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!description.trim()) return;
    setGenerating(true);
    setError(null);

    try {
      const resp = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/engagement-ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          type: "rejection-scenario",
          messages: [{ role: "user", content: description }],
        }),
      });

      if (!resp.ok) throw new Error("Failed to generate");

      // Non-streaming: collect full response
      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let full = "";
      let buf = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") continue;
          try {
            const p = JSON.parse(json);
            const c = p.choices?.[0]?.delta?.content;
            if (c) full += c;
          } catch { /* partial */ }
        }
      }

      // Extract JSON from response
      const jsonMatch = full.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("Could not parse scenario");

      const scenario = JSON.parse(jsonMatch[0]) as GeneratedScenario;
      onScenarioGenerated(scenario);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate scenario");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card className="border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-orange-500/5">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 rounded-lg bg-amber-500/15">
            <Swords className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-bold text-white">Create Your Own Scenario</h3>
            <p className="text-xs text-white/40">Describe a real rejection you're facing — AI will build a practice scenario</p>
          </div>
        </div>

        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g., I need to ask my boss for a raise but I'm afraid they'll say the budget doesn't allow it. I've been putting it off for months..."
          rows={3}
          className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm resize-none mb-3"
        />

        {error && <p className="text-xs text-red-400 mb-2">{error}</p>}

        <Button
          onClick={handleGenerate}
          disabled={!description.trim() || generating}
          className="bg-gradient-to-r from-amber-500 to-orange-600 text-white border-0"
          size="sm"
        >
          {generating ? (
            <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Building scenario...</>
          ) : (
            <><Sparkles className="w-4 h-4 mr-2" /> Generate Practice Scenario</>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
