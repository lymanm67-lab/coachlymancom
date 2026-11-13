import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const JELLYPOD_API_BASE = "https://api.jellypod.com/v1";

interface JellypodEpisode {
  id: string;
  podcast_id: string;
  status: string;
  title: string;
  description: string;
  image_url: string | null;
  video_url: string | null;
  audio_url: string | null;
  duration: number;
  created_at: string;
  updated_at: string;
}

interface PodcastEpisode {
  id: string;
  title: string;
  date: string;
  dateDisplay: string;
  url: string;
  description: string;
  audioUrl: string | null;
  videoUrl: string | null;
  imageUrl: string | null;
  duration: number;
  status: string;
}

function formatDate(isoDate: string): { iso: string; display: string } {
  const d = new Date(isoDate);
  if (isNaN(d.getTime())) return { iso: "", display: "" };
  const iso = d.toISOString().split("T")[0];
  const display = d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  return { iso, display };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const JELLYPOD_API_KEY = Deno.env.get("JELLYPOD_API_KEY");
    if (!JELLYPOD_API_KEY) {
      throw new Error("JELLYPOD_API_KEY is not configured");
    }

    const url = new URL(req.url);
    const rawLimit = parseInt(url.searchParams.get("limit") || "20", 10);
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 20;
    // Visitors can't pick which show or which unpublished episodes to load.
    const podcastId = Deno.env.get("JELLYPOD_PODCAST_ID") || "";

    const params = new URLSearchParams();
    params.set("limit", String(limit));
    if (podcastId) params.set("podcast_id", podcastId);
    params.set("status", "published");

    console.log(`Fetching episodes from Jellypod API`);

    const response = await fetch(`${JELLYPOD_API_BASE}/episodes?${params.toString()}`, {
      headers: {
        "Authorization": `Bearer ${JELLYPOD_API_KEY}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error(`Jellypod API error [${response.status}]:`, errText);
      throw new Error(`Jellypod API returned ${response.status}`);
    }

    const data = await response.json();
    const jellypodEpisodes: JellypodEpisode[] = data.data || [];

    // Stagger display dates every 2 weeks from today backwards
    // so episodes don't all show the same created_at date.
    const today = new Date();
    const episodes: PodcastEpisode[] = jellypodEpisodes.map((ep, idx) => {
      const staggered = new Date(today);
      staggered.setDate(staggered.getDate() - idx * 14);
      const { iso, display } = formatDate(staggered.toISOString());
      return {
        id: ep.id,
        title: ep.title,
        date: iso,
        dateDisplay: display,
        url: `https://sacredgreeks.jellypod.com/episodes/${ep.id}`,
        description: ep.description || "",
        audioUrl: ep.audio_url,
        videoUrl: ep.video_url,
        imageUrl: ep.image_url,
        duration: ep.duration,
        status: ep.status,
      };
    });

    console.log(`Fetched ${episodes.length} episodes from Jellypod API`);

    return new Response(JSON.stringify({
      success: true,
      episodes,
      pagination: data.pagination || null,
    }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, max-age=0",
        ...corsHeaders,
      },
    });
  } catch (error) {
    console.error("Podcast fetch error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
