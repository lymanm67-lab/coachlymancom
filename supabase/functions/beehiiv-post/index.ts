// Create / schedule / send a Beehiiv post from the admin newsletter composer.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Action = "draft" | "schedule" | "send";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);

    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: user.id,
      _role: "admin",
    });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const action = (body.action || "draft") as Action;
    const title = String(body.title || "").trim();
    const subtitle = body.subtitle ? String(body.subtitle).trim() : undefined;
    const subject_line = body.subject_line ? String(body.subject_line).trim() : undefined;
    const preview_text = body.preview_text ? String(body.preview_text).trim() : undefined;
    const html = String(body.html || "").trim();
    const scheduled_at = body.scheduled_at ? String(body.scheduled_at) : undefined;

    if (!title || !html) return json({ error: "Title and body are required." }, 400);
    if (action === "schedule" && !scheduled_at) {
      return json({ error: "scheduled_at required to schedule." }, 400);
    }

    const apiKey = Deno.env.get("BEEHIIV_API_KEY");
    const rawPubId = Deno.env.get("BEEHIIV_PUBLICATION_ID") ?? "";
    const pubId = rawPubId.startsWith("pub_") ? rawPubId : `pub_${rawPubId}`;
    if (!apiKey || !pubId) return json({ error: "Beehiiv not configured." }, 500);

    // Beehiiv Posts API: https://developers.beehiiv.com/api-reference/posts/create
    const status = action === "draft" ? "draft" : "confirmed";
    const payload: Record<string, unknown> = {
      title,
      subtitle,
      subject_line: subject_line || title,
      preview_text,
      body_content: html,
      status,
      email_settings: { email_subject_line: subject_line || title, preview_text },
    };
    if (action === "schedule") payload.scheduled_at = scheduled_at;
    if (action === "send") payload.scheduled_at = new Date(Date.now() + 60_000).toISOString();

    const resp = await fetch(`https://api.beehiiv.com/v2/publications/${pubId}/posts`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const result = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      console.error("beehiiv post error", resp.status, result);
      return json({ error: result?.errors?.[0]?.message || `Beehiiv ${resp.status}`, details: result }, resp.status);
    }

    return json({ ok: true, action, post: result?.data ?? result });
  } catch (e) {
    console.error("beehiiv-post failed", e);
    return json({ error: String(e) }, 500);
  }
});

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
