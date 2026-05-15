// Manus Cloud Computer task launcher (admin only)
// Actions: create (start a task), status (check task by id)
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const MANUS_BASE = "https://api.manus.ai/v2";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return json({ error: "Unauthorized" }, 401);
    }
    const supa = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: userData, error: userErr } = await supa.auth.getUser();
    if (userErr || !userData?.user) return json({ error: "Unauthorized" }, 401);

    const { data: isAdmin } = await supa.rpc("has_role", {
      _user_id: userData.user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const key = Deno.env.get("MANUS_API_KEY");
    if (!key) return json({ error: "MANUS_API_KEY not configured" }, 500);

    const body = await req.json().catch(() => ({}));
    const action = (body?.action ?? "create") as "create" | "status";

    if (action === "create") {
      const prompt = String(body?.prompt ?? "").trim();
      if (!prompt) return json({ error: "prompt required" }, 400);
      const mode = body?.mode ?? "fast";
      const resp = await fetch(`${MANUS_BASE}/task.create`, {
        method: "POST",
        headers: {
          "x-manus-api-key": key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt, mode }),
      });
      const text = await resp.text();
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { parsed = text; }
      return json({ ok: resp.ok, status: resp.status, data: parsed }, 200);
    }

    if (action === "status") {
      const taskId = String(body?.taskId ?? "").trim();
      if (!taskId) return json({ error: "taskId required" }, 400);
      const resp = await fetch(`${MANUS_BASE}/task.status`, {
        method: "POST",
        headers: {
          "x-manus-api-key": key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ taskId }),
      });
      const text = await resp.text();
      let parsed: unknown;
      try { parsed = JSON.parse(text); } catch { parsed = text; }
      return json({ ok: resp.ok, status: resp.status, data: parsed }, 200);
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
