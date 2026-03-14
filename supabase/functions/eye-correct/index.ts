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
    const { video_url } = await req.json();
    if (!video_url) {
      return new Response(JSON.stringify({ error: "video_url is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Submit to fal.ai queue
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
    const requestId = submitData.request_id;

    if (!requestId) {
      throw new Error("No request_id returned from fal.ai");
    }

    // Poll for result (max ~3 minutes)
    const maxAttempts = 36;
    const pollInterval = 5000;

    for (let i = 0; i < maxAttempts; i++) {
      await new Promise((r) => setTimeout(r, pollInterval));

      const statusRes = await fetch(
        `https://queue.fal.run/fal-ai/eye-correct/requests/${requestId}/status`,
        {
          headers: { Authorization: `Key ${FAL_KEY}` },
        }
      );

      const statusData = await statusRes.json();

      if (statusData.status === "COMPLETED") {
        // Fetch result
        const resultRes = await fetch(
          `https://queue.fal.run/fal-ai/eye-correct/requests/${requestId}`,
          {
            headers: { Authorization: `Key ${FAL_KEY}` },
          }
        );

        const resultData = await resultRes.json();

        return new Response(JSON.stringify({ video: resultData.video }), {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      if (statusData.status === "FAILED") {
        throw new Error(`Eye correction failed: ${JSON.stringify(statusData)}`);
      }
    }

    throw new Error("Eye correction timed out after 3 minutes");
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown error";
    console.error("eye-correct error:", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
