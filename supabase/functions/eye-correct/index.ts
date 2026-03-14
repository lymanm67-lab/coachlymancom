import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const FAL_KEY = Deno.env.get("FAL_KEY");
  if (!FAL_KEY) {
    return new Response(JSON.stringify({ error: "FAL_KEY not configured" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Authenticate
  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } }
  );

  const token = authHeader.replace("Bearer ", "");
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
  if (claimsError || !claimsData?.claims) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const body = await req.json();

    // ── POLL MODE: check status of existing request ──
    if (body.request_id) {
      const { request_id } = body;

      const statusRes = await fetch(
        `https://queue.fal.run/fal-ai/eye-correct/requests/${request_id}/status`,
        { headers: { Authorization: `Key ${FAL_KEY}` } }
      );
      const statusData = await statusRes.json();

      if (statusData.status === "COMPLETED") {
        const resultRes = await fetch(
          `https://queue.fal.run/fal-ai/eye-correct/requests/${request_id}`,
          { headers: { Authorization: `Key ${FAL_KEY}` } }
        );
        const resultData = await resultRes.json();
        return new Response(JSON.stringify({ status: "completed", video: resultData.video }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (statusData.status === "FAILED") {
        return new Response(JSON.stringify({ status: "failed", error: "Eye correction failed on server" }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Still processing — return queue position if available
      return new Response(JSON.stringify({
        status: "processing",
        queue_position: statusData.queue_position ?? null,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── SUBMIT MODE: start a new eye-correct job ──
    const { video_url } = body;
    if (!video_url) {
      return new Response(JSON.stringify({ error: "video_url is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const submitRes = await fetch("https://queue.fal.run/fal-ai/eye-correct", {
      method: "POST",
      headers: {
        Authorization: `Key ${FAL_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ video_url }),
    });

    if (!submitRes.ok) {
      const errBody = await submitRes.text();
      if (submitRes.status === 403 || errBody.includes("Exhausted balance")) {
        return new Response(JSON.stringify({ error: "Eye correction service balance exhausted. Please top up your fal.ai account." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`fal.ai submit failed [${submitRes.status}]: ${errBody}`);
    }

    const submitData = await submitRes.json();
    if (!submitData.request_id) {
      throw new Error("No request_id returned from fal.ai");
    }

    return new Response(JSON.stringify({ status: "submitted", request_id: submitData.request_id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("eye-correct error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
