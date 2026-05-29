// Data Insights Analyst — Gemini 2.5 Pro via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { dataset: string; question: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "data-insights",
  provider: "lovable",
  model: "google/gemini-2.5-pro",
  system:
    "You are a senior data analyst for founders. Read the data, find the signal, and explain it in plain language. Return: (1) Top 3 findings, (2) one chart description that would make the insight obvious, (3) 3 recommended actions ranked by ROI.",
  parseInputs: (i) => {
    const dataset = String(i?.dataset ?? "").trim();
    if (!dataset) throw new Error("dataset required");
    return { dataset, question: String(i?.question ?? "").trim() };
  },
  buildPrompt: ({ dataset, question }) =>
    `Data (CSV, JSON, or notes):\n${dataset}\n\nQuestion: ${question || "What should I do with this data?"}`,
  formatOutput: (raw) => ({ insights: raw.content }),
}));
