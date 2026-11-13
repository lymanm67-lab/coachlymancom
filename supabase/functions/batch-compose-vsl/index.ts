import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const STORAGE_BASE = "https://vbslhjddwpnditniodwh.supabase.co/storage/v1/object/public/ai-images";

// Reusable stock video clips categorized by pillar/theme
const CLIP_POOLS: Record<string, string[]> = {
  compliance: [
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-1-presenter.mp4`,
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-2-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-3-presenter.mp4`,
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-4-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-5-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/dodd-v4-clip-6-presenter.mp4`,
  ],
  coaching: [
    `${STORAGE_BASE}/vsl-clips/presenter-generic.mp4`,
    `${STORAGE_BASE}/vsl-clips/coaching-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/start-grow-presenter.mp4`,
    `${STORAGE_BASE}/vsl-clips/webinar-stock.mp4`,
  ],
  faith: [
    `${STORAGE_BASE}/vsl-clips/presenter-generic.mp4`,
    `${STORAGE_BASE}/vsl-clips/sacred-not-sinful-presenter.mp4`,
    `${STORAGE_BASE}/vsl-clips/shattered-masks-presenter.mp4`,
    `${STORAGE_BASE}/vsl-clips/coaching-stock.mp4`,
  ],
  default: [
    `${STORAGE_BASE}/vsl-clips/presenter-generic.mp4`,
    `${STORAGE_BASE}/vsl-clips/coaching-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/webinar-stock.mp4`,
    `${STORAGE_BASE}/vsl-clips/engagement-stock.mp4`,
  ],
};

// Map funnel slugs to pillar clip pools
const SLUG_PILLAR_MAP: Record<string, string> = {
  "5s-diagnostic-starter": "compliance",
  "focus-six-sigma": "compliance",
  "engagement-pulse-scorecard": "compliance",
  "mock-audit-survival-kit": "compliance",
  "dodd-5-systems": "compliance",
  "sacred-not-sinful": "faith",
  "shattered-masks": "faith",
  "faith-fraternity-field-guide": "faith",
  "harmony-in-the-hustle": "faith",
  "5-persona-quick-type-quiz": "faith",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Get all funnels missing VSL video files
    const { data: funnels, error } = await supabase
      .from("funnels")
      .select("slug, vsl_audio_url, vsl_video_url, pillar")
      .eq("is_active", true)
      .not("vsl_audio_url", "is", null);

    if (error) throw error;

    // Check which composed videos actually exist
    const { data: existingFiles } = await supabase.storage
      .from("ai-images")
      .list("vsl-composed");

    const existingSlugs = new Set(
      (existingFiles || []).map((f: any) => f.name.replace("-vsl-final.mp4", ""))
    );

    const missing = (funnels || []).filter(
      (f: any) => !existingSlugs.has(f.slug)
    );

    console.log(`Found ${missing.length} funnels missing VSL videos`);

    // Queue renders for each missing funnel (async mode)
    const results: Record<string, any> = {};

    for (const funnel of missing) {
      const pillar = SLUG_PILLAR_MAP[funnel.slug] || 
        (funnel.pillar?.toLowerCase() === "compliance" ? "compliance" :
         funnel.pillar?.toLowerCase() === "sacred greeks" || funnel.pillar?.toLowerCase() === "faith" ? "faith" :
         "coaching");
      const clips = CLIP_POOLS[pillar] || CLIP_POOLS.default;

      try {
        const composeRes = await fetch(`${SUPABASE_URL}/functions/v1/compose-vsl`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
          },
          body: JSON.stringify({
            audio_url: funnel.vsl_audio_url,
            video_clips: clips,
            funnel_slug: funnel.slug,
            audio_duration_seconds: 120,
            async: true,
          }),
        });

        const data = await composeRes.json();
        results[funnel.slug] = { status: "queued", render_id: data.render_id };
        console.log(`Queued: ${funnel.slug} → ${data.render_id}`);
      } catch (err) {
        results[funnel.slug] = { status: "error", error: String(err) };
        console.error(`Failed to queue ${funnel.slug}:`, err);
      }

      // Small delay between requests to avoid rate limiting
      await new Promise((r) => setTimeout(r, 1000));
    }

    return new Response(
      JSON.stringify({
        total_missing: missing.length,
        total_existing: existingSlugs.size,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("batch-compose-vsl error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
