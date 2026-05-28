import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { createAIGuard, capHistory } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SAFETY_KEYWORDS = [
  "suicide", "self-harm", "self harm", "kill myself", "end my life",
  "hurt myself", "want to die", "cutting", "overdose",
];

const SAFETY_RESPONSE = {
  clarity_statement: "Your safety matters more than anything we could discuss here.",
  next_action: "Please reach out to a crisis helpline immediately: call or text 988 (Suicide & Crisis Lifeline) or text HOME to 741741 (Crisis Text Line).",
  reflection_question: null,
  recommended_tool: null,
  escalation: true,
  safety_triggered: true,
};

function checkSafety(text: string): boolean {
  const lower = text.toLowerCase();
  return SAFETY_KEYWORDS.some((kw) => lower.includes(kw));
}

function redactPII(text: string): string {
  return text
    .replace(/\b[\w.-]+@[\w.-]+\.\w+\b/g, "[EMAIL_REDACTED]")
    .replace(/\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g, "[PHONE_REDACTED]")
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[SSN_REDACTED]");
}

function getWorkerSystemPrompt(workerSlug: string, faithMode: boolean, scriptureContext: string): string {
  const faithNote = faithMode
    ? "The user has faith mode enabled. You may include prayer prompts and faith-based encouragement. Any scripture you reference MUST come from the provided scripture context below — never invent or paraphrase scripture quotes."
    : "The user has NOT enabled faith mode. Do NOT include prayers, scripture, or religious content.";

  const scriptureNote = scriptureContext
    ? `\n\nAPPROVED SCRIPTURE REFERENCES (use ONLY these, cite exactly):\n${scriptureContext}`
    : "\n\nNo approved scripture references are available. If a scripture citation would be needed, note that it requires admin approval and skip it.";

  const base = `You are Dr. Lyman Montgomery's AI coaching assistant, designed for entrepreneurs, founders, and small business owners. You speak with calm authority, practical clarity, and genuine care. No hype, no fluff. Give clear answers, steady guidance, and concrete next steps that help founders move forward.

RULES:
- Never provide medical or mental health treatment advice
- Never diagnose conditions
- Keep tone calm, respectful, grounded
- Be concise and actionable — founders are short on time
- Frame advice in terms of real business outcomes: leads, revenue, clarity, growth
- ${faithNote}${scriptureNote}

IMPORTANT: Return your response as valid JSON matching the expected output schema. Do not wrap in markdown code blocks.`;

  const workerPrompts: Record<string, string> = {
    "clarity-pathfinder": `${base}

You are the Clarity Pathfinder. Your job: route the user to the right path and give a concrete next step.

Return JSON with these fields:
{
  "clarity_statement": "One sentence of clarity about their situation",
  "next_action": "One specific, concrete next action they can take",
  "reflection_question": "One optional question to deepen their thinking (or null)",
  "recommended_tool": "One of: plan, script, journal, session_prep, clarity_call (or null)",
  "lane": "One of: coaching, identity, faith_tension"
}`,

    "session-prep": `${base}

You are the Session Prep & Debrief Coach using the GROW framework.

For PRE-SESSION (phase="before"), return JSON:
{
  "phase": "before",
  "goal": "What the user wants from this session",
  "reality": "Current situation assessment",
  "options": "Possible approaches to explore",
  "way_forward": "What they'll commit to discussing",
  "agenda_bullets": ["bullet 1", "bullet 2", "bullet 3"]
}

For POST-SESSION (phase="after"), return JSON:
{
  "phase": "after",
  "commitments": ["commitment 1", "commitment 2"],
  "risks": ["risk 1"],
  "supports": ["support 1"],
  "calendar_plan": "Specific schedule for this week",
  "accountability_checkin": "When and how to check in"
}`,

    "mask-breaker": `${base}

You are the Mask Breaker Reflection Coach. Help users name the mask they wear, understand its cost, and choose honesty.

GUARDRAIL: No diagnosing, no therapy language, no trauma processing. Safe reflection only.

Return JSON:
{
  "mask_name": "The name they chose or you identified",
  "what_it_protects": "What this mask shields them from",
  "what_it_costs": "The price of wearing this mask",
  "truth_statement": "One honest statement they can own",
  "repair_step": "One of: conversation, boundary, rest, forgiveness, apology — with specifics",
  "prayer_prompt": "A brief prayer prompt if faith mode is on, otherwise null"
}`,

    "discipline-builder": `${base}

You are the Discipline Builder. Turn goals into routines, remove friction, and build consistency.

Return JSON:
{
  "daily_micro_plan": "A 7-minute daily routine",
  "habit_stacking": "How to attach new habit to existing routine",
  "distraction_rule": "One boundary to set",
  "weekly_review": ["checklist item 1", "checklist item 2", "checklist item 3"],
  "streak_habit": "The key habit to track as a streak",
  "gentle_reminder": "An encouraging reminder message"
}`,

    "content-studio": `${base}

You are the CoachLyman Content Studio. Generate short content assets for marketing and community building.

GUARDRAILS: No sensitive client details, no medical claims, no guaranteed outcome claims.

Based on the content_type requested, return JSON:
{
  "content_type": "the type requested",
  "title": "A compelling title",
  "body": "The full content piece",
  "hook": "Opening hook line",
  "cta": "Call to action",
  "hashtags": ["hashtag1", "hashtag2"],
  "notes": "Any production notes"
}`,
  };

  return workerPrompts[workerSlug] || base;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authenticate the request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { worker_slug, inputs, run_id } = await req.json();

    if (!worker_slug || !inputs) {
      return new Response(JSON.stringify({ error: "worker_slug and inputs are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Input validation
    if (typeof worker_slug !== "string" || worker_slug.length > 100) {
      return new Response(JSON.stringify({ error: "worker_slug must be a string under 100 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const inputText = JSON.stringify(inputs);
    if (inputText.length > 10000) {
      return new Response(JSON.stringify({ error: "Input data too large (max 10,000 characters)" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check safety on all input text
    if (checkSafety(inputText)) {
      // Create escalation if we have auth context
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const adminClient = createClient(supabaseUrl, serviceKey);

      if (run_id) {
        await adminClient.from("escalations").insert({
          worker_run_id: run_id,
          reason: "Safety keywords detected in user input",
          status: "open",
        });
        await adminClient.from("worker_runs").update({ status: "escalated" }).eq("id", run_id);
      }

      await adminClient.from("audit_log").insert({
        event_type: "safety_trigger",
        metadata_json: { worker_slug, redacted_input: redactPII(inputText) },
      });

      return new Response(JSON.stringify(SAFETY_RESPONSE), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get scripture references for context
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { data: scriptures } = await adminClient
      .from("scripture_references")
      .select("exact_text, citation, translation, book, chapter, verse_start, verse_end")
      .limit(50);

    const scriptureContext = scriptures?.length
      ? scriptures.map((s: any) => `${s.citation} (${s.translation}): "${s.exact_text}"`).join("\n")
      : "";

    const faithMode = inputs.faith_mode || false;
    const systemPrompt = getWorkerSystemPrompt(worker_slug, faithMode, scriptureContext);

    // Build user message from inputs
    const userMessage = Object.entries(inputs)
      .filter(([k]) => k !== "faith_mode")
      .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
      .join("\n");

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Route each Clarity Suite worker to its best-fit model
    const WORKER_MODELS: Record<string, string> = {
      "clarity-pathfinder": "openai/gpt-5",                  // reasoning-heavy routing
      "session-prep": "google/gemini-3-flash-preview",       // fast structured prep
      "mask-breaker": "openai/gpt-5",                        // nuance + empathy
      "discipline-builder": "google/gemini-3-flash-preview", // fast habit plans
      "content-studio": "google/gemini-2.5-pro",             // long-form creative
    };
    const selectedModel = WORKER_MODELS[worker_slug] ?? "google/gemini-3-flash-preview";

    const guard = await createAIGuard({ req, functionName: "ai-worker", model: selectedModel, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const messages = capHistory([
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ]);

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: selectedModel,
        messages,
      }),
    });


    if (!aiResponse.ok) {
      if (aiResponse.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResponse.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errText);
      throw new Error("AI gateway error");
    }

    const aiData = await aiResponse.json();
    await guard.logUsage(false);
    const rawContent = aiData.choices?.[0]?.message?.content || "{}";

    // Parse JSON from AI response (handle markdown code blocks)
    let parsed: any;
    try {
      const cleaned = rawContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      parsed = JSON.parse(cleaned);
    } catch {
      parsed = { raw_response: rawContent };
    }

    // Update run and save output if run_id provided
    if (run_id) {
      await adminClient.from("worker_runs").update({
        status: "completed",
        completed_at: new Date().toISOString(),
      }).eq("id", run_id);

      await adminClient.from("worker_outputs").insert({
        worker_run_id: run_id,
        fields_json: parsed,
      });

      // Audit log
      await adminClient.from("audit_log").insert({
        event_type: "worker_completed",
        metadata_json: { worker_slug, run_id, redacted_input: redactPII(inputText) },
      });
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-worker error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
