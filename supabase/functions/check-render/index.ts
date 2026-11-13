import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { render_id, funnel_slug, store } = await req.json();
    if (!render_id) {
      return new Response(JSON.stringify({ error: "render_id required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SHOTSTACK_API_KEY = Deno.env.get("SHOTSTACK_API_KEY");
    if (!SHOTSTACK_API_KEY) throw new Error("SHOTSTACK_API_KEY not configured");

    const res = await fetch(`https://api.shotstack.io/edit/v1/render/${render_id}`, {
      headers: { "x-api-key": SHOTSTACK_API_KEY },
    });
    const data = await res.json();
    const status = data?.response?.status;
    const url = data?.response?.url;

    if (status === "done" && url && store && funnel_slug) {
      // Download and store in Supabase
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const adminClient = createClient(supabaseUrl, serviceKey);

      const videoRes = await fetch(url);
      if (videoRes.ok) {
        const videoBytes = new Uint8Array(await videoRes.arrayBuffer());
        const fileName = `vsl-composed/${funnel_slug}-vsl-final.mp4`;
        await adminClient.storage.from("ai-images").upload(fileName, videoBytes, {
          contentType: "video/mp4", upsert: true,
        });
        const { data: publicUrl } = adminClient.storage.from("ai-images").getPublicUrl(fileName);

        await adminClient.from("funnels").update({ video_url: publicUrl.publicUrl }).eq("slug", funnel_slug);

        return new Response(JSON.stringify({
          status, video_url: publicUrl.publicUrl, shotstack_url: url, stored: true,
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    return new Response(JSON.stringify({
      status, video_url: url || null, render_id,
    }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
