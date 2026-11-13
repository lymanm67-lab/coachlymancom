import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";

const MAX_INPUT_CHARS = 50_000;
const CONFIRM_THRESHOLD = 10_000;

const PLATFORM_SPECS: Record<string, string> = {
  linkedin: "LinkedIn post: 1200-1800 chars, professional, hook line, line breaks, 3-5 hashtags at end.",
  twitter: "X/Twitter thread: 5-8 tweets, each <=270 chars, numbered (1/ 2/ ...), hook tweet first.",
  instagram: "Instagram caption: 800-1500 chars, conversational, emoji-friendly, 5-10 niche hashtags at end.",
  facebook: "Facebook post: 400-800 chars, story-style opening, single CTA.",
  threads: "Threads post: 400-500 chars, casual, punchy.",
  tiktok_hook: "TikTok hook script: 3 hook variations + 30-second voiceover script with shot directions.",
  youtube_short: "YouTube Short script: 45-second script with [VISUAL] cues and on-screen text suggestions.",
  blog_intro: "Blog intro: 150-word SEO-friendly intro paragraph plus 5 H2 outline headings.",
};

async function fetchSourceText(input: string): Promise<{ text: string; source: string }> {
  const trimmed = input.trim();
  // URL?
  if (/^https?:\/\//i.test(trimmed)) {
    const isYouTube = /(?:youtube\.com|youtu\.be)/i.test(trimmed);
    try {
      const res = await fetch(trimmed, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; ContentRemix/1.0)" },
        redirect: "follow",
      });
      const html = await res.text();
      // Strip scripts/styles
      const cleaned = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      // Pull title + og:description for context
      const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim() ?? "";
      const desc =
        html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
        "";
      const body = cleaned.slice(0, MAX_INPUT_CHARS);
      const text = `TITLE: ${title}\nDESCRIPTION: ${desc}\n\nCONTENT:\n${body}`;
      return { text, source: isYouTube ? "youtube" : "article" };
    } catch (e) {
      throw new Error(`Failed to fetch URL: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  return { text: trimmed.slice(0, MAX_INPUT_CHARS), source: "text" };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);try {
    const body = await req.json();
    const input: string = (body.input ?? "").toString();
    const platforms: string[] = Array.isArray(body.platforms) ? body.platforms : [];
    const tone: string = (body.tone ?? "neutral").toString();
    const confirmed: boolean = body.confirmed === true;

    if (!input || input.trim().length < 5) {
      return new Response(JSON.stringify({ error: "Provide a URL or at least 5 characters of text." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (platforms.length === 0) {
      return new Response(JSON.stringify({ error: "Pick at least one output platform." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const validPlatforms = platforms.filter((p) => p in PLATFORM_SPECS);
    if (validPlatforms.length === 0) {
      return new Response(JSON.stringify({ error: "Unknown platforms." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const model = "google/gemini-3-flash-preview";
    const guard = await createAIGuard({ req, functionName: "content-remix", model });
    if (guard.quotaExceeded) return guard.quotaResponse!;

    // Fetch source content
    const { text: sourceText, source } = await fetchSourceText(input);

    // Confirm gate for large inputs
    if (sourceText.length > CONFIRM_THRESHOLD && !confirmed) {
      return new Response(JSON.stringify({
        requires_confirmation: true,
        estimated_chars: sourceText.length,
        message: `Source is ${sourceText.length.toLocaleString()} characters. Confirm to proceed.`,
      }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Cache check
    const cacheKey = { source, sourceText, platforms: validPlatforms.sort(), tone };
    const cached = await guard.getCached(cacheKey);
    if (cached) {
      await guard.logUsage(true);
      return guard.cachedResponse(cached);
    }

    // Build platform spec
    const specs = validPlatforms.map((p) => `- ${p}: ${PLATFORM_SPECS[p]}`).join("\n");
    const toneNote = tone === "neutral"
      ? "Tone: clear, direct, motivating for entrepreneurs and founders."
      : `Tone: ${tone}.`;

    const systemPrompt = `You repurpose source content into platform-tailored social posts.
${toneNote}
Rules:
- NO em-dashes or en-dashes. Use commas or periods.
- Plain language. No generic coaching jargon.
- Keep the source's core message intact. Do not invent stats.
- Return ONLY the requested platforms via the tool call.`;

    const userPrompt = `SOURCE TYPE: ${source}
SOURCE CONTENT:
${sourceText}

OUTPUT REQUIREMENTS:
${specs}`;

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const properties: Record<string, unknown> = {};
    for (const p of validPlatforms) {
      properties[p] = { type: "string", description: PLATFORM_SPECS[p] };
    }

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [{
          type: "function",
          function: {
            name: "emit_remixes",
            description: "Return remixed posts for each requested platform.",
            parameters: {
              type: "object",
              properties,
              required: validPlatforms,
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "emit_remixes" } },
      }),
    });

    if (aiRes.status === 429) {
      return new Response(JSON.stringify({ error: "Rate limited. Try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Add funds in workspace settings." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiRes.ok) {
      const t = await aiRes.text();
      console.error("AI gateway error", aiRes.status, t);
      throw new Error("AI gateway error");
    }

    const aiJson = await aiRes.json();
    const args = aiJson.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) throw new Error("No tool call in AI response");

    const remixes = JSON.parse(args) as Record<string, string>;
    const payload = { remixes, source, source_chars: sourceText.length };

    await guard.saveCache(cacheKey, payload);
    await guard.logUsage(false);

    return new Response(JSON.stringify(payload), {
      headers: { ...corsHeaders, "Content-Type": "application/json", "X-AI-Cache": "MISS" },
    });
  } catch (e) {
    console.error("content-remix error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
