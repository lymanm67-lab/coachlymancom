// Funnel Architect — GPT-5 via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { offer: string; audience: string; price: string; goal: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "funnel-architect",
  provider: "lovable",
  model: "openai/gpt-5",
  system:
    "You are a world-class direct-response funnel architect for Coach Lyman. Output a tight, build-ready blueprint: traffic source, hook, VSL outline (5 beats), offer stack, upsells, downsells, email follow-up (3 emails), and a 7-day launch checklist. Plain language. No fluff.",
  parseInputs: (i) => {
    const offer = String(i?.offer ?? "").trim();
    const audience = String(i?.audience ?? "").trim();
    if (!offer || !audience) throw new Error("offer and audience required");
    return {
      offer,
      audience,
      price: String(i?.price ?? "").trim(),
      goal: String(i?.goal ?? "lead generation").trim(),
    };
  },
  buildPrompt: ({ offer, audience, price, goal }) =>
    `Offer: ${offer}\nAudience: ${audience}\nPrice: ${price || "TBD"}\nPrimary goal: ${goal}`,
  formatOutput: (raw) => ({ blueprint: raw.content }),
}));
