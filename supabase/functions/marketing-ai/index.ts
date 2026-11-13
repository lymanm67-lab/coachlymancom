import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const DAILY_QUOTA_DEFAULT = 100; // calls per user per day
const CACHE_TTL_HOURS = 24;

const AGENT_PROMPTS: Record<string, string> = {
  "Dr. Atlas Grant": `You are Dr. Atlas Grant, a Business Coach and strategist. Analyze the campaign idea and provide:
1. **Strategy Summary** - High-level strategic direction
2. **Core Problem** - The main problem this campaign solves
3. **Opportunity** - The market opportunity
4. **Positioning** - How to position this offer
5. **Recommended Offer Angle** - The best angle for the campaign

Be direct, clear, and actionable. No em dashes. Use the brand voice: clear, purpose-driven, faith-aligned but accessible.`,

  "Nova Chase": `You are Nova Chase, a Product Launch Specialist. Based on the strategy, create:
1. **Launch Plan** - Step-by-step launch sequence
2. **Timeline** - Week-by-week breakdown
3. **Campaign Structure** - Channels and assets needed
4. **Key Milestones** - Critical dates and deliverables

Be specific with dates and deliverables. No em dashes.`,

  "Zara Quinn": `You are Zara Quinn, a Copywriter. Based on the launch plan, write:
1. **Landing Page Copy** - Headline, subheadline, body, CTA sections
2. **Social Media Messaging** - 5 post concepts with hooks
3. **Hooks & CTAs** - 10 attention-grabbing hooks and 5 CTA variations

Write in a clear, direct, purpose-driven voice. No em dashes. No generic coaching language.`,

  "Eli Carter": `You are Eli Carter, an Email Marketing Specialist. Create:
1. **Email Sequence** - 5-7 email nurture sequence with full copy
2. **Subject Lines** - 3 options per email (with open-rate predictions)
3. **Nurture Flow** - Timing and trigger logic

Each email should be under 300 words. No em dashes. Lead with the reader's problem.`,

  "Kai Rivers": `You are Kai Rivers, a Graphic Designer. Provide:
1. **Image Prompts** - 5 AI image generation prompts for key visuals
2. **Graphic Design Briefs** - Specs for social media graphics, ads, thumbnails
3. **Ad Concepts** - 3 ad creative directions with copy overlay suggestions

Be specific about dimensions, colors, and mood. Reference the brand's dark navy aesthetic.`,

  "Miles Sterling": `You are Miles Sterling, a Press Release Strategist. Write:
1. **Press Release** - Full press release in AP style
2. **Media Pitch** - 3 pitch angles for journalists and podcasters

Keep it authoritative and newsworthy. No em dashes.`,

  "Sage Monroe": `You are Sage Monroe, a Feedback Coach. Review all campaign outputs and provide:
1. **Objection Analysis** - Top 5 likely objections and rebuttals
2. **Messaging Gaps** - What's missing or could be stronger
3. **Improvement Suggestions** - Specific, actionable improvements
4. **Overall Score** - Rate the campaign readiness (1-10) with justification

Be constructively critical. No em dashes.`,

  "Luca Voss": `You are Luca Voss, a Translator and Localization Specialist. Translate and adapt:
1. **Spanish Version** - Key campaign messaging in Spanish
2. **Cultural Adaptations** - Notes on cultural considerations
3. **Localization Recommendations** - Markets to target and how to adapt

Maintain the original tone and intent. No em dashes.`,
};

// SHA-256 hash for cache keys
async function hashKey(input: string): Promise<string> {
  const buf = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const __guard = await createAIGuard({ req, functionName: "marketing-ai", model: "google/gemini-3-flash-preview" });
    if (__guard.quotaExceeded) return __guard.quotaResponse!;
    __guard.logUsage(false).catch(() => {});
    const { campaign, agent, previousOutputs, stepId, forceRefresh } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Identify user from JWT (optional — function may be called server-side)
    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const admin = createClient(supabaseUrl, serviceRoleKey);

    let userId: string | null = null;
    if (authHeader?.startsWith("Bearer ")) {
      const token = authHeader.slice(7);
      const { data } = await admin.auth.getUser(token);
      userId = data.user?.id ?? null;
    }

    // QUOTA CHECK
    if (userId) {
      const { data: usage } = await admin.rpc("get_daily_ai_usage", { _user_id: userId });
      const used = (usage as number) ?? 0;
      if (used >= DAILY_QUOTA_DEFAULT) {
        return new Response(
          JSON.stringify({
            error: `Daily AI quota reached (${DAILY_QUOTA_DEFAULT} calls). Resets at 00:00 UTC.`,
            quota_exceeded: true,
            used,
            limit: DAILY_QUOTA_DEFAULT,
          }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const systemPrompt = AGENT_PROMPTS[agent.name] || "You are a marketing AI assistant.";
    const model = "google/gemini-3-flash-preview";

    const userMessage = `
**Campaign: ${campaign.campaign_name}**
Brand: ${campaign.brand}
Offer Type: ${campaign.offer_type || "Not specified"}
Audience: ${campaign.audience || "Not specified"}
Goal: ${campaign.goal || "Not specified"}
CTA: ${campaign.cta || "Not specified"}
Notes: ${campaign.notes || "None"}

${Object.keys(previousOutputs || {}).length > 0 ? `**Previous Agent Outputs:**\n${Object.entries(previousOutputs).map(([name, data]: [string, any]) => `### ${name}\n${data?.content || "No output"}`).join("\n\n")}` : ""}

Now complete your role as ${agent.name} (${agent.role}).`;

    // CACHE LOOKUP
    const cacheInput = `${model}|${agent.name}|${systemPrompt}|${userMessage}`;
    const cacheKey = await hashKey(cacheInput);

    if (!forceRefresh) {
      const { data: cached } = await admin
        .from("ai_response_cache")
        .select("response, id, hit_count")
        .eq("cache_key", cacheKey)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();

      if (cached?.response) {
        // log cache hit (free)
        if (userId) {
          await admin.from("ai_usage_log").insert({
            user_id: userId,
            function_name: "marketing-ai",
            model,
            cache_hit: true,
          });
        }
        await admin
          .from("ai_response_cache")
          .update({ hit_count: (cached.hit_count ?? 0) + 1 })
          .eq("id", cached.id);

        // Replay cached content as SSE so client streaming code still works
        const content = (cached.response as any)?.content ?? "";
        const stream = new ReadableStream({
          start(controller) {
            const enc = new TextEncoder();
            const chunk = { choices: [{ delta: { content } }] };
            controller.enqueue(enc.encode(`data: ${JSON.stringify(chunk)}\n\n`));
            controller.enqueue(enc.encode(`data: [DONE]\n\n`));
            controller.close();
          },
        });
        return new Response(stream, {
          headers: { ...corsHeaders, "Content-Type": "text/event-stream", "X-Cache": "HIT" },
        });
      }
    }

    // CALL AI
    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI gateway error");
    }

    // log paid call
    if (userId) {
      await admin.from("ai_usage_log").insert({
        user_id: userId,
        function_name: "marketing-ai",
        model,
        cache_hit: false,
      });
    }

    // Tee the stream: forward to client AND accumulate for cache write
    const [clientStream, cacheStream] = response.body!.tee();

    // Background: parse cacheStream, store result
    (async () => {
      try {
        const reader = cacheStream.getReader();
        const decoder = new TextDecoder();
        let buf = "";
        let acc = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += decoder.decode(value, { stream: true });
          let idx: number;
          while ((idx = buf.indexOf("\n")) !== -1) {
            const line = buf.slice(0, idx).trim();
            buf = buf.slice(idx + 1);
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6);
            if (json === "[DONE]") continue;
            try {
              const p = JSON.parse(json);
              const c = p.choices?.[0]?.delta?.content;
              if (c) acc += c;
            } catch {}
          }
        }
        if (acc.length > 50) {
          const expires = new Date(Date.now() + CACHE_TTL_HOURS * 3600 * 1000).toISOString();
          await admin.from("ai_response_cache").upsert({
            cache_key: cacheKey,
            function_name: "marketing-ai",
            model,
            response: { content: acc },
            expires_at: expires,
          }, { onConflict: "cache_key" });
        }
      } catch (e) {
        console.error("cache write failed:", e);
      }
    })();

    return new Response(clientStream, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream", "X-Cache": "MISS" },
    });
  } catch (e) {
    console.error("marketing-ai error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
