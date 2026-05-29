// Deep Thinker — Claude via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { problem: string; context: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "deep-thinker",
  provider: "anthropic",
  model: "claude-sonnet-4-5",
  system:
    "You are a deep-reasoning strategic thinking partner for entrepreneurs and founders. Be rigorous, surface assumptions, and prefer clarity over cleverness.",
  parseInputs: (i) => {
    const problem = String(i?.problem ?? "").trim();
    if (!problem) throw new Error("problem required");
    return { problem, context: String(i?.context ?? "").trim() };
  },
  buildPrompt: ({ problem, context }) => [
    `Problem to think through deeply: ${problem}`,
    context ? `\nContext: ${context}` : "",
    `\nWalk through the problem step by step. Surface hidden assumptions, weigh trade-offs, and end with a clear recommendation and the strongest counter-argument to it.`,
  ].join(""),
  formatOutput: (raw) => ({ analysis: raw.content }),
}));
