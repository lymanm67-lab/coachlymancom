import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { join_code, poll_id, participant_id, answer } = await req.json();

    if (!join_code || !poll_id || !participant_id || answer === undefined) {
      return new Response(JSON.stringify({ error: "Missing required fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (typeof participant_id !== "string" || participant_id.length > 100) {
      return new Response(JSON.stringify({ error: "Invalid participant_id" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Verify session is live and poll belongs to it
    const { data: poll, error: pollErr } = await supabase
      .from("live_polls")
      .select("id, session_id, type, is_active, live_poll_sessions!inner(status, join_code)")
      .eq("id", poll_id)
      .single();

    if (pollErr || !poll) {
      return new Response(JSON.stringify({ error: "Poll not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // @ts-ignore nested select
    const session = poll.live_poll_sessions;
    if (session.status !== "live" || session.join_code !== join_code) {
      return new Response(JSON.stringify({ error: "Session not live or join code mismatch" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Upsert vote (one per participant per poll)
    const { error: voteErr } = await supabase
      .from("live_poll_votes")
      .upsert(
        { poll_id, participant_id, answer },
        { onConflict: "poll_id,participant_id" }
      );

    if (voteErr) {
      return new Response(JSON.stringify({ error: voteErr.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Return updated tally
    const { data: votes } = await supabase
      .from("live_poll_votes")
      .select("answer")
      .eq("poll_id", poll_id);

    return new Response(JSON.stringify({ ok: true, count: votes?.length ?? 0 }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
