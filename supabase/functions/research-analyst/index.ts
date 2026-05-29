// Research Analyst — Perplexity sonar-pro via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { topic: string; context: string; recency: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "research-analyst",
  provider: "perplexity",
  model: "sonar-pro",
  system:
    "You are a senior research analyst for entrepreneurs and founders. Be precise, cite sources, and structure findings clearly.",
  parseInputs: (i) => {
    const topic = String(i?.topic ?? "").trim();
    if (!topic) throw new Error("topic required");
    return {
      topic,
      context: String(i?.context ?? "").trim(),
      recency: String(i?.recency ?? "month"),
    };
  },
  buildPrompt: ({ topic, context }) => context
    ? `Research topic: ${topic}\n\nAdditional context: ${context}\n\nProvide a concise executive briefing with key findings, supporting facts, and clear citations.`
    : `Research topic: ${topic}\n\nProvide a concise executive briefing with key findings, supporting facts, and clear citations.`,
  formatOutput: (raw) => ({ briefing: raw.content, sources: raw.citations ?? [] }),
  recency: "month",
}));
