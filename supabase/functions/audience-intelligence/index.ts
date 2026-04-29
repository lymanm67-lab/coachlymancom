import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM = `You are an elite audience research strategist for coaches, authors, and consultants.
Generate a deep, specific, defensible Ideal Customer Persona profile from the user's niche and offer.
Use plain language. NO em-dashes (—) or en-dashes (–). Be concrete. Avoid generic jargon.
Use the provided tool to return structured data only.`;

const TOOL = {
  type: "function",
  function: {
    name: "build_audience_persona",
    description: "Returns a complete 10-block ICP intelligence dossier",
    parameters: {
      type: "object",
      properties: {
        ai_summary: { type: "string", description: "2-3 sentence executive summary of the persona" },
        demographics: {
          type: "object",
          properties: {
            age_range: { type: "string" },
            gender_split: { type: "string" },
            income_range: { type: "string" },
            education: { type: "string" },
            occupation: { type: "string" },
            location: { type: "string" },
            family_status: { type: "string" },
          },
          required: ["age_range", "income_range", "occupation", "location"],
        },
        psychographics: {
          type: "object",
          properties: {
            values: { type: "array", items: { type: "string" } },
            beliefs: { type: "array", items: { type: "string" } },
            personality_traits: { type: "array", items: { type: "string" } },
            lifestyle: { type: "string" },
            self_identity: { type: "string" },
          },
          required: ["values", "beliefs", "personality_traits", "lifestyle"],
        },
        socialgraphics: {
          type: "object",
          properties: {
            platforms_active: { type: "array", items: { type: "string" }, description: "Specific platforms with usage notes" },
            communities: { type: "array", items: { type: "string" }, description: "Real Facebook groups, subreddits, Slack/Discord, LinkedIn groups" },
            influencers_followed: { type: "array", items: { type: "string" } },
            engagement_style: { type: "string" },
          },
          required: ["platforms_active", "communities", "influencers_followed"],
        },
        pain_points: {
          type: "array",
          items: {
            type: "object",
            properties: {
              pain: { type: "string" },
              severity: { type: "string", enum: ["low", "medium", "high", "critical"] },
              quote: { type: "string", description: "How they would phrase it themselves" },
            },
            required: ["pain", "severity", "quote"],
          },
          description: "6-8 specific pain points",
        },
        fears: {
          type: "array",
          items: {
            type: "object",
            properties: {
              fear: { type: "string" },
              root_cause: { type: "string" },
            },
            required: ["fear", "root_cause"],
          },
          description: "5-7 deep fears",
        },
        aspirations: {
          type: "array",
          items: {
            type: "object",
            properties: {
              aspiration: { type: "string" },
              why_it_matters: { type: "string" },
            },
            required: ["aspiration", "why_it_matters"],
          },
          description: "5-7 aspirations",
        },
        buying_triggers: {
          type: "array",
          items: {
            type: "object",
            properties: {
              trigger: { type: "string" },
              context: { type: "string", description: "When/why this trigger fires" },
              best_offer_response: { type: "string" },
            },
            required: ["trigger", "context", "best_offer_response"],
          },
          description: "5-7 buying triggers",
        },
        search_behavior: {
          type: "object",
          properties: {
            top_queries: { type: "array", items: { type: "string" }, description: "10-15 actual search queries" },
            youtube_searches: { type: "array", items: { type: "string" } },
            question_formats: { type: "array", items: { type: "string" }, description: "How vs why vs best vs vs" },
            intent_breakdown: { type: "string" },
          },
          required: ["top_queries", "youtube_searches", "question_formats"],
        },
        content_consumption: {
          type: "object",
          properties: {
            youtube_channels: { type: "array", items: { type: "string" } },
            podcasts: { type: "array", items: { type: "string" } },
            newsletters: { type: "array", items: { type: "string" } },
            books: { type: "array", items: { type: "string" } },
            content_formats_preferred: { type: "array", items: { type: "string" } },
            consumption_times: { type: "string" },
          },
          required: ["youtube_channels", "podcasts", "newsletters", "content_formats_preferred"],
        },
        trusted_sources: {
          type: "object",
          properties: {
            media_outlets: { type: "array", items: { type: "string" } },
            authority_figures: { type: "array", items: { type: "string" } },
            certifications_orgs: { type: "array", items: { type: "string" } },
            review_sites: { type: "array", items: { type: "string" } },
            trust_signals_that_convert: { type: "array", items: { type: "string" } },
          },
          required: ["media_outlets", "authority_figures", "trust_signals_that_convert"],
        },
      },
      required: [
        "ai_summary", "demographics", "psychographics", "socialgraphics",
        "pain_points", "fears", "aspirations", "buying_triggers",
        "search_behavior", "content_consumption", "trusted_sources",
      ],
      additionalProperties: false,
    },
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const __guard = await createAIGuard({ req, functionName: "audience-intelligence", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { niche, offer_type, audience_notes, source_url, location } = await req.json();

    if (!niche || typeof niche !== "string") {
      return new Response(JSON.stringify({ error: "niche is required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    let scrapedContext = "";
    if (source_url && typeof source_url === "string") {
      const FIRECRAWL_API_KEY = Deno.env.get("FIRECRAWL_API_KEY");
      if (FIRECRAWL_API_KEY) {
        try {
          const r = await fetch("https://api.firecrawl.dev/v2/scrape", {
            method: "POST",
            headers: { Authorization: `Bearer ${FIRECRAWL_API_KEY}`, "Content-Type": "application/json" },
            body: JSON.stringify({ url: source_url, formats: ["markdown"], onlyMainContent: true }),
          });
          if (r.ok) {
            const j = await r.json();
            const md = j.data?.markdown || j.markdown || "";
            scrapedContext = md.substring(0, 4000);
          }
        } catch (e) {
          console.warn("Firecrawl scrape failed, continuing:", e);
        }
      }
    }

    const userMessage = `Build a deep ICP intelligence dossier.

Niche: ${niche}
Offer Type: ${offer_type || "Not specified"}
Geographic Scope: ${location || "National (United States)"}
Notes: ${audience_notes || "None"}

${scrapedContext ? `Reference content from competitor/source URL:\n${scrapedContext}` : ""}

Build the persona for COACHES, AUTHORS, OR CONSULTANTS serving this niche. Tailor demographics, communities, influencers, search behavior, and trusted sources to the geographic scope above (e.g. for international, use country-specific platforms and language; for states/cities, name local meetups, chambers, regional media). Be specific. Name real platforms, real communities, real influencers, real podcasts, real search queries. No vague answers.`;

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-pro",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userMessage },
        ],
        tools: [TOOL],
        tool_choice: { type: "function", function: { name: "build_audience_persona" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Try again shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds to continue." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResp.text();
      console.error("AI error:", aiResp.status, t);
      throw new Error("AI generation failed");
    }

    const data = await aiResp.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("No persona returned");

    const persona = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ persona }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("audience-intelligence error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
