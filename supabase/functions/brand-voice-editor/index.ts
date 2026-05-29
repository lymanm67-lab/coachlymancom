// Brand Voice Editor — Claude via shared aiRouter
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { handleWorker } from "../_shared/aiRouter.ts";

interface Inputs { source: string; channel: string; }

serve((req) => handleWorker<Inputs>(req, {
  fnName: "brand-voice-editor",
  provider: "anthropic",
  model: "claude-sonnet-4-5",
  system:
    "You are the Coach Lyman brand voice editor. Voice: clear, direct, motivating, founder-to-founder. No em-dashes or en-dashes. Use plain language. Honor trademark terms with the trademark symbol. Keep edits tight and ship-ready. Return the rewritten copy first, then 3 bullet edit notes.",
  parseInputs: (i) => {
    const source = String(i?.source ?? "").trim();
    if (!source) throw new Error("source copy required");
    return { source, channel: String(i?.channel ?? "general").trim() };
  },
  buildPrompt: ({ source, channel }) =>
    `Channel: ${channel}\n\nOriginal copy:\n${source}\n\nRewrite in the Coach Lyman voice.`,
  formatOutput: (raw) => ({ rewritten_copy: raw.content }),
  maxTokens: 2000,
}));
