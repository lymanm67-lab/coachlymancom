// Founder Clarity Score grader.
import { anonHourlyLimit, safeChat } from "../_shared/anonLimit.ts";
// Takes quiz answers, asks Lovable AI to grade the open-text "offer" answer,
// composes 3 personalized recommendations, persists the row, returns share token.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

interface Answers {
  stage: string;          // Idea | Launched | Stuck | Scaling
  pillar: string;         // Faith | Compliance | Coaching | Finance
  offer: string;          // free text
  audience: string[];     // multi-choice
  revenue: string;        // range
  blocker: string;        // choice
  email: string;
  name?: string;
}

const TIERS = [
  { min: 0,  label: "Spark"   },
  { min: 41, label: "Builder" },
  { min: 71, label: "Operator"},
  { min: 86, label: "Scaler"  },
];

function tierFor(score: number) {
  return [...TIERS].reverse().find(t => score >= t.min)!.label;
}

// Deterministic baseline scores (so a quiz always returns something even if AI fails)
function baselineDimensions(a: Answers) {
  const stage = { Idea: 4, Stuck: 6, Launched: 12, Scaling: 18 }[a.stage] ?? 8;
  const audienceScore = Math.min(20, (a.audience?.length ?? 0) * 5 + 5);
  const monetization = {
    "0":   4,
    "<1k": 8,
    "1-5k": 12,
    "5-25k":16,
    "25k+":20,
  }[a.revenue] ?? 8;
  const momentum = stage; // proxy
  const offerStrength = Math.min(20, Math.max(4, Math.floor((a.offer?.length ?? 0) / 8)));
  const clarity = Math.min(20, Math.max(4, Math.floor((a.offer?.split(" ").length ?? 0))));
  return {
    clarity,
    audience: audienceScore,
    offer_strength: offerStrength,
    monetization,
    momentum,
  };
}

function recommendationsFor(score: number, pillar: string) {
  const recs: Array<{ title: string; href: string; reason: string }> = [];
  if (score < 41) {
    recs.push({ title: "Rejection Advantage™", href: "/rejection-advantage", reason: "Build the courage and conversion habits that turn 'no' into momentum." });
    recs.push({ title: "I WILL™ Framework Ebook", href: "/i-will-ebook", reason: "Get unstuck with a daily clarity practice founders use to launch." });
  } else if (score < 71) {
    recs.push({ title: "Workflow Office System™", href: "/products", reason: "Install the 5-component productivity engine to scale what's working." });
    recs.push({ title: "Launch a full offer funnel", href: "/launchpad", reason: "Use the Offer Launchpad to ship a deck, funnel page and VSL in under an hour." });
  } else {
    recs.push({ title: "Book a Strategy Call", href: "/strategy-call", reason: "Your foundation is strong. Time to compound with senior advisory." });
    recs.push({ title: "Enterprise Engagement", href: "/enterprise", reason: "Bring the system in-house for your team or organization." });
  }
  // pillar-specific add-on
  const byPillar: Record<string, { title: string; href: string; reason: string }> = {
    Faith:      { title: "Faith-Driven Growth Path",   href: "/sacred-not-sinful",         reason: "Anchor your business in your faith without compromising profit." },
    Compliance: { title: "Compliance Accelerator™",    href: "/compliance-accelerator",    reason: "Pillar-aligned compliance training and BOPA pipeline." },
    Coaching:   { title: "Focus-Driven Coaching™",     href: "/focus-driven-coaching",     reason: "The signature coaching system for clarity and execution." },
    Finance:    { title: "Prism Budget™",              href: "/prism-budget",              reason: "Master the money side with our embedded financial OS." },
  };
  if (byPillar[pillar]) recs.push(byPillar[pillar]);
  return recs.slice(0, 3);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __limited = await anonHourlyLimit(req, "clarity-score-grade", 10, corsHeaders);
  if (__limited) return __limited;

  let body: Answers;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Invalid JSON" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  if (!body.email || !body.offer || !body.pillar) {
    return new Response(JSON.stringify({ error: "Missing required fields: email, offer, pillar" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const guard = await createAIGuard({
    req,
    functionName: "clarity-score-grade",
    model: "google/gemini-3-flash-preview",
    allowAnon: true,
  });
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const baseline = baselineDimensions(body);
  let aiAdjusted = baseline;
  let aiFeedback = "";

  // Try AI grading; fall back gracefully on failure.
  const cached = await guard.getCached(body) as { dimensions: typeof baseline; feedback: string } | null;
  if (cached) {
    aiAdjusted = cached.dimensions;
    aiFeedback = cached.feedback;
    await guard.logUsage(true);
  } else {
    try {
      const apiKey = Deno.env.get("LOVABLE_API_KEY");
      if (apiKey) {
        const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
          body: JSON.stringify({
            model: "google/gemini-3-flash-preview",
            messages: [
              { role: "system", content:
                "You are a senior business strategist grading a founder's offer on 5 dimensions: clarity, audience, offer_strength, monetization, momentum. Each 0-20. Return STRICT JSON: {\"dimensions\":{\"clarity\":n,\"audience\":n,\"offer_strength\":n,\"monetization\":n,\"momentum\":n},\"feedback\":\"2-3 sentences, direct, motivating, no dashes\"}. No markdown, no preamble." },
              { role: "user", content:
                `Stage: ${body.stage}\nPillar: ${body.pillar}\nOffer: ${body.offer}\nAudience: ${(body.audience||[]).join(", ")}\nRevenue: ${body.revenue}\nBiggest blocker: ${body.blocker}\n\nBaseline scores (adjust up or down with reasoning):\n${JSON.stringify(baseline)}` },
            ],
            response_format: { type: "json_object" },
          }),
        });
        if (res.ok) {
          const json = await res.json();
          const content = json.choices?.[0]?.message?.content ?? "{}";
          const parsed = JSON.parse(content);
          if (parsed.dimensions) {
            aiAdjusted = {
              clarity:        Math.max(0, Math.min(20, Math.round(parsed.dimensions.clarity ?? baseline.clarity))),
              audience:       Math.max(0, Math.min(20, Math.round(parsed.dimensions.audience ?? baseline.audience))),
              offer_strength: Math.max(0, Math.min(20, Math.round(parsed.dimensions.offer_strength ?? baseline.offer_strength))),
              monetization:   Math.max(0, Math.min(20, Math.round(parsed.dimensions.monetization ?? baseline.monetization))),
              momentum:       Math.max(0, Math.min(20, Math.round(parsed.dimensions.momentum ?? baseline.momentum))),
            };
          }
          aiFeedback = String(parsed.feedback ?? "").slice(0, 600);
          await guard.saveCache(body, { dimensions: aiAdjusted, feedback: aiFeedback });
          await guard.logUsage(false);
        } else {
          console.error("AI gateway error", res.status, await res.text());
        }
      }
    } catch (e) {
      console.error("AI grading failed, using baseline", e);
    }
  }

  const total =
    aiAdjusted.clarity + aiAdjusted.audience + aiAdjusted.offer_strength +
    aiAdjusted.monetization + aiAdjusted.momentum;
  const tier = tierFor(total);
  const recs = recommendationsFor(total, body.pillar);

  const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
  const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const sb = createClient(SUPABASE_URL, SERVICE_KEY);

  const { data: row, error } = await sb.from("clarity_scores").insert({
    email: body.email,
    name: body.name ?? null,
    pillar: body.pillar,
    answers: body,
    dimension_scores: aiAdjusted,
    total_score: total,
    tier,
    recommendations: recs,
    ai_feedback: aiFeedback,
  }).select("id, share_token").single();

  if (error || !row) {
    console.error("Insert failed", error);
    return new Response(JSON.stringify({ error: "Could not save score" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  // Lead score signal (best-effort)
  try { await sb.rpc("compute_lead_score", { p_email: body.email }); } catch {}

  // Fire optional Resend email (non-blocking, best-effort)
  try {
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const lovableKey = Deno.env.get("LOVABLE_API_KEY");
    if (resendKey && lovableKey) {
      const resultUrl = `https://www.coachlyman.com/clarity-score/result/${row.share_token}`;
      const html = `
        <div style="font-family:system-ui,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#0f172a">
          <h1 style="font-size:22px;margin:0 0 8px">Your Founder Clarity Score: ${total}/100</h1>
          <p style="margin:0 0 16px;color:#475569">Tier: <strong>${tier}</strong></p>
          ${aiFeedback ? `<p style="margin:0 0 16px">${aiFeedback}</p>` : ""}
          <p style="margin:24px 0"><a href="${resultUrl}" style="background:#0f172a;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none">View Your Full Report</a></p>
          <p style="font-size:12px;color:#94a3b8">Coach Lyman &middot; Built for founders.</p>
        </div>`;
      fetch("https://connector-gateway.lovable.dev/resend/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${lovableKey}`,
          "X-Connection-Api-Key": resendKey,
        },
        body: JSON.stringify({
          from: "Coach Lyman <onboarding@resend.dev>",
          to: [body.email],
          subject: `Your Founder Clarity Score: ${total}/100`,
          html,
        }),
      }).catch(e => console.error("Resend email failed", e));
    }
  } catch (e) {
    console.error("Email dispatch threw", e);
  }

  return new Response(JSON.stringify({
    id: row.id,
    share_token: row.share_token,
    total,
    tier,
    dimensions: aiAdjusted,
    feedback: aiFeedback,
    recommendations: recs,
  }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
