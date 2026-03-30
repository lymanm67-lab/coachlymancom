import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const JELLYPOD_API_BASE = "https://api.jellypod.com/v1";

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Auth check
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );

  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
  if (claimsError || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
  }

  const JELLYPOD_API_KEY = Deno.env.get("JELLYPOD_API_KEY");
  if (!JELLYPOD_API_KEY) {
    return new Response(JSON.stringify({ error: "JELLYPOD_API_KEY is not configured" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const jellypodHeaders = {
    "Authorization": `Bearer ${JELLYPOD_API_KEY}`,
    "Content-Type": "application/json",
  };

  try {
    const body = await req.json();
    const { action } = body;

    // LIST PODCASTS
    if (action === "list_podcasts") {
      const res = await fetch(`${JELLYPOD_API_BASE}/podcasts?limit=100`, { headers: jellypodHeaders });
      if (!res.ok) throw new Error(`Jellypod list podcasts failed [${res.status}]: ${await res.text()}`);
      const data = await res.json();
      return new Response(JSON.stringify({ success: true, podcasts: data.data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // LIST EPISODES
    if (action === "list_episodes") {
      const params = new URLSearchParams();
      if (body.podcast_id) params.set("podcast_id", body.podcast_id);
      if (body.status) params.set("status", body.status);
      params.set("limit", String(body.limit || 20));

      const res = await fetch(`${JELLYPOD_API_BASE}/episodes?${params}`, { headers: jellypodHeaders });
      if (!res.ok) throw new Error(`Jellypod list episodes failed [${res.status}]: ${await res.text()}`);
      const data = await res.json();
      return new Response(JSON.stringify({ success: true, episodes: data.data, pagination: data.pagination }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GET EPISODE STATUS
    if (action === "get_episode") {
      if (!body.episode_id) {
        return new Response(JSON.stringify({ error: "episode_id required" }), { status: 400, headers: corsHeaders });
      }
      const res = await fetch(`${JELLYPOD_API_BASE}/episodes/${body.episode_id}`, { headers: jellypodHeaders });
      if (!res.ok) throw new Error(`Jellypod get episode failed [${res.status}]: ${await res.text()}`);
      const data = await res.json();
      return new Response(JSON.stringify({ success: true, episode: data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // GENERATE EPISODE
    if (action === "generate") {
      if (!body.podcast_id || !body.prompt) {
        return new Response(JSON.stringify({ error: "podcast_id and prompt are required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const generateBody: Record<string, unknown> = {
        prompt: body.prompt,
      };
      if (body.title) generateBody.title = body.title;
      if (body.host_ids) generateBody.host_ids = body.host_ids;
      if (body.source_ids) generateBody.source_ids = body.source_ids;
      if (body.options) generateBody.options = body.options;

      const res = await fetch(
        `${JELLYPOD_API_BASE}/podcasts/${body.podcast_id}/episodes/generate`,
        { method: "POST", headers: jellypodHeaders, body: JSON.stringify(generateBody) }
      );

      if (!res.ok) {
        const errText = await res.text();
        console.error(`Generate episode failed [${res.status}]:`, errText);
        throw new Error(`Generate failed [${res.status}]: ${errText}`);
      }

      const data = await res.json();
      console.log(`Episode generation started: ${data.data?.id}`);

      return new Response(JSON.stringify({ success: true, episode: data.data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // PUBLISH EPISODE
    if (action === "publish") {
      if (!body.episode_id) {
        return new Response(JSON.stringify({ error: "episode_id is required" }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const publishBody: Record<string, unknown> = {};
      if (body.scheduled_time) publishBody.scheduled_time = body.scheduled_time;

      const res = await fetch(
        `${JELLYPOD_API_BASE}/episodes/${body.episode_id}/publish`,
        { method: "POST", headers: jellypodHeaders, body: JSON.stringify(publishBody) }
      );

      if (!res.ok) {
        const errText = await res.text();
        console.error(`Publish episode failed [${res.status}]:`, errText);
        throw new Error(`Publish failed [${res.status}]: ${errText}`);
      }

      const data = await res.json();
      console.log(`Episode published: ${body.episode_id}`);

      return new Response(JSON.stringify({ success: true, episode: data.data || data }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: `Unknown action: ${action}` }), {
      status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Jellypod manage error:", error);
    const msg = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
