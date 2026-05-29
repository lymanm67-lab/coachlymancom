// SEO Strategist — Perplexity sonar-pro via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { topic: string; audience: string; intent: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "seo-strategist",
  provider: "perplexity",
  model: "sonar-pro",
  system: "You are a senior SEO strategist. Be precise, cite sources, and produce build-ready briefs.",
  parseInputs: (i) => {
    const topic = String(i?.topic ?? "").trim();
    if (!topic) throw new Error("topic required");
    return {
      topic,
      audience: String(i?.audience ?? "").trim(),
      intent: String(i?.intent ?? "informational").trim(),
    };
  },
  buildPrompt: ({ topic, audience, intent }) =>
    `Topic: ${topic}\nAudience: ${audience || "small-business founders"}\nSearch intent: ${intent}\n\nReturn: (1) 10 high-opportunity keywords with rough monthly volume estimates, (2) top 5 ranking competitors and their angle, (3) SERP gaps to exploit, (4) a content brief for a 1,500-word article (H1, H2 outline, target keywords, internal link ideas).`,
  formatOutput: (raw) => ({ strategy: raw.content, sources: raw.citations ?? [] }),
  recency: "month",
}));
