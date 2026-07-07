// Broadcast Clone AI: given 1-2 sample emails + a topic, generate a new draft
// email campaign (subject + HTML) in the same voice, optionally with a follow-up.
// Writes result(s) into broadcast_campaigns as status='draft'. One AI call.

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

interface Body {
  sample1: string;
  sample2?: string;
  topic: string;
  campaignName: string;
  tone?: string;
  brand?: string | null;
  includeFollowUp?: boolean;
  followUpDays?: number;
}

const MODEL = "google/gemini-2.5-flash";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const body = (await req.json()) as Body;
    const sample1 = (body.sample1 || "").trim();
    const topic = (body.topic || "").trim();
    const campaignName = (body.campaignName || "").trim();
    if (!sample1 || !topic || !campaignName) {
      return new Response(JSON.stringify({ error: "sample1, topic, and campaignName are required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const sample2 = (body.sample2 || "").trim();
    const tone = (body.tone || "Match the samples").trim();
    const includeFollowUp = !!body.includeFollowUp;
    const followUpDays = Math.max(1, Math.min(30, Number(body.followUpDays) || 3));

    const guard = await createAIGuard({ req, functionName: "broadcast-clone-ai", model: MODEL, allowAnon: false });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    const system = `You are an expert email copywriter cloning the voice, structure, cadence, and CTA style of the provided sample email(s). You output STRICT JSON only — no prose, no markdown fences.

Rules:
- Match the sample(s) for: tone, sentence length, paragraph rhythm, greeting style, sign-off, and CTA placement.
- Do NOT copy sample text verbatim. Write fresh copy on the new topic.
- Keep HTML simple and inline-safe: <p>, <strong>, <em>, <a href>, <ul><li>, <br>. No <script>, no <style> blocks, no external CSS.
- No em-dashes (—) or en-dashes (–). Use commas or periods.
- Return JSON of the exact shape: {"email1":{"subject":"...","html":"..."}${includeFollowUp ? ',"email2":{"subject":"...","html":"..."}' : ""}}`;

    const user = `NEW CAMPAIGN TOPIC:
${topic}

TONE DIRECTION: ${tone}

SAMPLE EMAIL 1 (mimic voice/structure):
"""
${sample1}
"""
${sample2 ? `\nSAMPLE EMAIL 2 (also mimic):\n"""\n${sample2}\n"""\n` : ""}
${includeFollowUp
  ? `Produce TWO emails: email1 is the primary send; email2 is a ${followUpDays}-day follow-up that references email1 without repeating it.`
  : 'Produce ONE email (email1).'}

Return JSON only.`;

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      if (aiRes.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiRes.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add credits in Settings." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI gateway ${aiRes.status}: ${errText}`);
    }

    const aiData = await aiRes.json();
    const content = aiData?.choices?.[0]?.message?.content ?? "{}";
    let parsed: any;
    try {
      parsed = JSON.parse(content);
    } catch {
      // strip fences if any
      const cleaned = content.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
      parsed = JSON.parse(cleaned);
    }

    await guard.logUsage(false);

    const e1 = parsed?.email1;
    const e2 = includeFollowUp ? parsed?.email2 : null;
    if (!e1?.subject || !e1?.html) {
      throw new Error("Model did not return a valid email1");
    }

    // Insert as drafts using service role
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

    const brand = body.brand && body.brand.trim() ? body.brand.trim() : null;
    const rows: Array<{ name: string; subject: string; html_body: string; segment_filter: any; status: string; campaign_type: string; brand: string | null }> = [
      {
        name: campaignName,
        subject: e1.subject,
        html_body: e1.html,
        segment_filter: {},
        status: "draft",
        campaign_type: "broadcast",
        brand,
      },
    ];
    if (e2?.subject && e2?.html) {
      rows.push({
        name: `${campaignName} - Follow-up`,
        subject: e2.subject,
        html_body: e2.html,
        segment_filter: {},
        status: "draft",
        campaign_type: "broadcast",
        brand,
      });
    }

    const { data: inserted, error: insErr } = await supabase
      .from("broadcast_campaigns")
      .insert(rows)
      .select("id, name, subject, html_body");
    if (insErr) throw insErr;

    return new Response(JSON.stringify({ ok: true, campaigns: inserted, followUpDays }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("broadcast-clone-ai error", e);
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
