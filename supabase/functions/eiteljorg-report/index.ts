// Generates an interpretation report (findings, meaning, next steps) from
// aggregated Eiteljorg questionnaire results. Admin only.
import { requireAuth } from "../_shared/authGuard.ts";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const MODEL = "google/gemini-3.6-flash";

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

type Summary = {
  organization?: string;
  forms: {
    name: string;
    completed: number;
    partial: number;
    latestSubmissionAt?: string | null;
    questions: {
      title: string;
      kind: string;
      responses: number;
      average: number | null;
      distribution?: { label: string; count: number }[];
      answers?: string[];
    }[];
  }[];
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireAuth(req, { requireAdmin: true });
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  let summary: Summary;
  let mode: "standard" | "alignment" = "standard";
  try {
    const body = await req.json();
    summary = body?.summary;
    if (body?.mode === "alignment") mode = "alignment";
    if (!summary?.forms?.length) return json({ error: "No results to report on" }, 400);
  } catch {
    return json({ error: "Invalid request body" }, 400);
  }

  const apiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!apiKey) return json({ error: "AI is not configured" }, 500);

  // Trim free-text to keep the prompt bounded.
  const compact = {
    v: 3, // bump to invalidate cached reports written before the client corrections
    mode,
    organization: summary.organization ?? "Eiteljorg Museum",
    forms: summary.forms.map((f) => ({
      name: f.name,
      completed: f.completed,
      partial: f.partial,
      latest: f.latestSubmissionAt ?? null,
      questions: f.questions.map((q) => ({
        title: q.title,
        kind: q.kind,
        responses: q.responses,
        average: q.average,
        distribution: q.distribution?.slice(0, 12) ?? [],
        answers: (q.answers ?? []).slice(0, 25).map((a) => String(a).slice(0, 400)),
      })),
    })),
  };

  const guard = await createAIGuard({ req, functionName: "eiteljorg-report", model: MODEL, allowAnon: false });
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const cached = await guard.getCached(compact);
  if (cached) {
    await guard.logUsage(true);
    return guard.cachedResponse(cached);
  }

  // Fixed credibility block. Reproduce verbatim so the client sees the same bio every time.
  const aboutSection = [
    "End every report with this exact final section, reproduced word for word:",
    "## About Dr. Lyman Montgomery",
    "Dr. Lyman A. Montgomery, Ph.D., is a human resources scholar, organizational development consultant, and employee engagement strategist with more than 25 years of experience helping leadership teams turn people problems into performance gains.",
    "",
    "His doctoral research focused on employee engagement, motivation, and opportunity, the AMO framework, and how leadership behavior shapes discretionary effort. He translates that research into practical systems leaders can run without adding headcount.",
    "",
    "He is a Certified Manager, an IPMA Certified Professional, a Lean Six Sigma Black Belt, a certified mediator, and a certified business consultant. He is the author of From I CANT to I WILL and host of the From I CANT to I WILL Podcast.",
    "",
    "He advises museums, nonprofits, public agencies, and growth stage companies on engagement measurement, culture repair, compliance readiness, and leadership development.",
    "",
    "Learn more at www.coachlyman.com.",
  ].join("\n");

  const alignmentSystem = [
    "You are Dr. Lyman Montgomery, an organizational development and employee engagement consultant.",
    "You write client-ready alignment reports that put staff results and leadership results side by side.",
    "Write in clear, direct, plain language. Never use em dashes or en dashes. Use commas or periods instead.",
    "Ground every claim in the numbers and quotes provided. Never invent data.",
    "Return GitHub-flavored Markdown only, no preamble.",
    "Use exactly these top level sections:",
    "# Eiteljorg Staff and Leadership Alignment Report",
    "## Executive Summary",
    "## Side by Side Scorecard",
    "## Where Staff and Leadership Agree",
    "## Where They See It Differently (Perception Gaps)",
    "## Root Causes Behind the Gaps",
    "## Shared Wins to Build On",
    "## Joint Action Plan (First 30 Days, 60 to 90 Days, 6 Months)",
    "## How to Work Together (Meeting Cadence, Feedback Loops, Shared Ownership)",
    "## Harmony Scorecard and Metrics to Track",
    "## Facilitated Conversation Guide (questions to ask in a joint session)",
    "In Side by Side Scorecard, output a markdown table with columns: Theme, Staff Score, Leadership Score, Gap, What It Means.",
    "Match questions across the two surveys by topic even when the wording differs, and say so when a topic only appears on one survey.",
    "In Joint Action Plan, every item names a staff owner and a leadership owner, the shared commitment, and the expected outcome.",
    "Frame every gap as a solvable problem the two groups fix together, not as blame.",
    "## About Dr. Lyman Montgomery",
    aboutSection,
  ].join("\n");

  const standardSystem = [
    "You are Dr. Lyman Montgomery, an organizational development and employee engagement consultant.",
    "You write client-ready assessment reports for museum and nonprofit leadership teams.",
    "Write in clear, direct, plain language. Never use em dashes or en dashes. Use commas or periods instead.",
    "Ground every claim in the numbers and quotes provided. Never invent data.",
    "Return GitHub-flavored Markdown only, no preamble.",
    "Use exactly these top level sections:",
    "# Eiteljorg Engagement Assessment Report",
    "## Executive Summary",
    "## Response Overview",
    "## Key Findings (with the score and what it means for each)",
    "## Strengths to Protect",
    "## Risks and Root Causes",
    "## Staff vs Leadership Gaps",
    "## Recommendations (grouped as First 30 Days, 60 to 90 Days, and 6 Months)",
    "## Suggested Metrics to Track",
    "## Next Steps for Leadership",
    "In Key Findings, cite the actual averages and percentages. In Recommendations, make each item specific, assign a likely owner, and state the expected outcome.",
    "## About Dr. Lyman Montgomery",
    aboutSection,
  ].join("\n");

  // Client verified corrections. These override anything implied by survey comments.
  const corrections = [
    "VERIFIED CLIENT FACTS. These are confirmed by the organization and override any impression given by open ended survey comments. Never contradict them.",
    "1. The organization has 25 organizational goals, not 50. Never state or imply 50 goals.",
    "2. Open ended survey comments are perceptions, not verified facts. Always label them as staff perception and interpret them within the full survey results. Never present a single comment as an organizational fact.",
    "3. A compensation study has been completed. Staff are positioned at the median to high end of the market range. Do not claim pay is below market or that compensation has not been studied.",
    "4. No current projects are unfunded. Do not describe projects as unfunded or underfunded.",
    "5. Leadership is actively holding staff accountable and has implemented accountability processes and expectations. Credit that existing work, and frame any accountability item as reinforcing or communicating the processes already in place, not as creating them from scratch.",
    "Where staff perception conflicts with these verified facts, name it as a communication or perception gap and recommend closing the gap, rather than repeating the perception as fact.",
  ].join("\n");

  const system = (mode === "alignment" ? alignmentSystem : standardSystem) + "\n" + corrections;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content:
            "Here are the aggregated questionnaire results as JSON. Produce the full report.\n\n" +
            JSON.stringify(compact),
        },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error("eiteljorg-report gateway error", res.status, text);
    if (res.status === 429) return json({ error: "AI is rate limited. Try again in a minute." }, 429);
    if (res.status === 402) {
      return json({ error: "AI credits are exhausted. Add credits in Lovable to generate the report." }, 402);
    }
    return json({ error: "Report generation failed", details: text.slice(0, 400) }, 502);
  }

  const data = await res.json();
  const markdown: string = data?.choices?.[0]?.message?.content ?? "";
  if (!markdown.trim()) return json({ error: "The model returned an empty report" }, 502);

  const payload = { markdown, mode, generatedAt: new Date().toISOString(), model: MODEL };
  await guard.saveCache(compact, payload);
  await guard.logUsage(false);
  return json(payload);
});
