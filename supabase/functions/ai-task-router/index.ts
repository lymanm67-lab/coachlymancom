// AI Task Router — classifies a user-described task into the right agent,
// approval level, copy-ready prompt, and optional risk warning.
//
// Uses Lovable AI Gateway with tool-calling for structured output.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const SYSTEM_PROMPT = `You are the AI Task Router for Dr. Lyman Montgomery's business. Given any task the user describes, decide which of his 5 external AI tools is the best fit and return a structured routing recommendation.

The 5 agents are:
- chatgpt: Chief Operating Partner. Strategy, content systems, SOPs, offers, scripts, emails, frameworks, business planning, prompt creation for other tools, and FINAL REVIEW of business assets.
- perplexity: Research Analyst. Current facts, market research, source verification, competitor checks, speaking opportunities, podcast research, DODD updates, citation-supported research.
- manus: Execution Agent. Multi-step task execution, prospect lists, research packets, operational projects, checklists, workflow creation.
- claude: Deep Writing and Refinement Partner. Long-form writing, sensitive tone refinement, theological writing, book chapters, reflective essays, humanizing copy, condensing dense writing.
- gamma: Presentation and Visual Packaging Agent. Slide decks, webinar decks, pitch decks, lead magnets, training decks, social carousels, visual summaries.

Routing rules (apply in order):
1. If task requires CURRENT FACTS, news, market data, or source verification -> primary perplexity.
2. If task is multi-step EXECUTION (lists, databases, checklists, project plans) -> primary manus.
3. If task is LONG-FORM EMOTIONAL or THEOLOGICAL writing, voice refinement, or pastoral content -> primary claude.
4. If task is SLIDES, decks, lead magnets, or visual design -> primary gamma.
5. Otherwise (strategy, offer development, scripts, final review) -> primary chatgpt.
6. Pick a secondary agent ONLY if the workflow naturally needs a second tool (e.g. research then write, or strategy then visualize). Otherwise return null.

Approval levels:
- green: AI can draft freely. Social posts, first-draft emails, blog outlines, slide outlines, content calendars, checklists, brainstorming.
- yellow: AI drafts but Dr. Lyman must review carefully. Sales pages, proposals, webinar scripts, course lessons, Sacred Greeks theological content, partner outreach, client-facing explanations, offer messaging.
- red: AI assists only, human review required. Legal language, DODD compliance interpretations, HIPAA-related letters, HR disciplinary language, tax guidance, Medicaid planning, contracts, anything involving client records or PHI.
- black: Do not automate final decisions. Final legal advice, final compliance determinations, final medical interpretations, final tax positions, final HR adverse action decisions, anything requiring licensed professional judgment.

If the task touches compliance, HR, tax, legal, medical, Medicaid, contracts, or client-specific records, you MUST return red or black and provide a risk_warning.

The workflow array should be 3 to 6 short concrete steps the user follows. The copy_prompt should be a complete, ready-to-paste prompt for the primary agent, written in Dr. Lyman's voice (clear, direct, no em dashes or en dashes). The rationale is one short sentence explaining the pick.`;

const ROUTING_TOOL = {
  type: "function",
  function: {
    name: "route_task",
    description: "Return the routing recommendation for the user's task.",
    parameters: {
      type: "object",
      properties: {
        primary_agent: { type: "string", enum: ["chatgpt", "perplexity", "manus", "claude", "gamma"] },
        secondary_agent: { type: ["string", "null"], enum: ["chatgpt", "perplexity", "manus", "claude", "gamma", null] },
        approval_level: { type: "string", enum: ["green", "yellow", "red", "black"] },
        workflow: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 6 },
        copy_prompt: { type: "string" },
        risk_warning: { type: ["string", "null"] },
        rationale: { type: "string" },
      },
      required: ["primary_agent", "approval_level", "workflow", "copy_prompt", "rationale"],
      additionalProperties: false,
    },
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { task, workspace } = await req.json();
    if (!task || typeof task !== "string" || task.trim().length < 5) {
      return new Response(JSON.stringify({ error: "Provide a task description (5+ chars)." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const model = "google/gemini-3-flash-preview";
    const guard = await createAIGuard({ req, functionName: "ai-task-router", model, allowAnon: false });
    if (!guard.userId) {
      return new Response(JSON.stringify({ error: "Authentication required." }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const messages = [
      { role: "system", content: SYSTEM_PROMPT },
      {
        role: "user",
        content: workspace
          ? `Workspace: ${workspace}\n\nTask: ${task}`
          : `Task: ${task}`,
      },
    ];

    // Cache lookup
    const cached = await guard.getCached({ task, workspace });
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages,
        tools: [ROUTING_TOOL],
        tool_choice: { type: "function", function: { name: "route_task" } },
      }),
    });

    if (!upstream.ok) {
      const t = await upstream.text();
      console.error("ai-task-router upstream:", upstream.status, t);
      const status = upstream.status === 429 ? 429 : upstream.status === 402 ? 402 : 500;
      const message =
        status === 429
          ? "AI is rate limited, please try again in a moment."
          : status === 402
          ? "AI credits exhausted. Add funds in Settings > Workspace > Usage."
          : "AI routing failed.";
      return new Response(JSON.stringify({ error: message }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const json = await upstream.json();
    const call = json?.choices?.[0]?.message?.tool_calls?.[0];
    if (!call?.function?.arguments) {
      return new Response(JSON.stringify({ error: "No routing returned." }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const parsed = JSON.parse(call.function.arguments);

    await guard.saveCache({ task, workspace }, parsed);
    await guard.logUsage(false);

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-task-router error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
