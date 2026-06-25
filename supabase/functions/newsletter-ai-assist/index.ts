// AI assist for newsletter composer: draft, polish, subject suggestions.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type Mode = "draft" | "polish" | "subject" | "preview";

const SYSTEM = `You write "The I WILL Letter" — a weekly newsletter by Dr. Lyman Montgomery for entrepreneurs and founders.
Voice: direct, motivating, no fluff. Avoid em-dashes and en-dashes entirely; use periods or commas instead.
Sections when drafting a full issue: The Shift, The Story, The Move (one action), From the Studio (podcast tie-in).
Length: 600-900 words. Return clean semantic HTML (h2, p, ul, blockquote). No <html>/<body> wrappers.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Unauthorized" }, 401);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { global: { headers: { Authorization: authHeader } } },
    );
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return json({ error: "Unauthorized" }, 401);
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) return json({ error: "Forbidden" }, 403);

    const body = await req.json().catch(() => ({}));
    const mode = (body.mode || "polish") as Mode;
    const topic = String(body.topic || "").slice(0, 2000);
    const html = String(body.html || "").slice(0, 20000);
    const title = String(body.title || "").slice(0, 200);

    let userPrompt = "";
    if (mode === "draft") {
      userPrompt = `Draft a full issue on this topic:\n\n${topic || title}\n\nReturn HTML only.`;
    } else if (mode === "polish") {
      userPrompt = `Polish this newsletter HTML. Tighten copy, strengthen verbs, keep structure. Remove any em-dashes or en-dashes. Return HTML only.\n\n${html}`;
    } else if (mode === "subject") {
      userPrompt = `Suggest 5 punchy email subject lines (max 55 chars each) for this issue. Return as a JSON array of strings only, no prose.\n\nTitle: ${title}\n\nBody:\n${html.slice(0, 4000)}`;
    } else if (mode === "preview") {
      userPrompt = `Write a single preview text line (max 90 chars) that complements the subject and increases opens. Return plain text only.\n\nTitle: ${title}\n\nBody:\n${html.slice(0, 4000)}`;
    }

    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return json({ error: "LOVABLE_API_KEY missing" }, 500);

    const resp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: userPrompt },
        ],
      }),
    });

    if (resp.status === 429) return json({ error: "Rate limit hit. Try again in a minute." }, 429);
    if (resp.status === 402) return json({ error: "AI credits exhausted." }, 402);
    if (!resp.ok) {
      const t = await resp.text();
      console.error("ai gateway error", resp.status, t);
      return json({ error: `AI ${resp.status}` }, 500);
    }

    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content ?? "";
    return json({ ok: true, mode, content });
  } catch (e) {
    console.error("newsletter-ai-assist failed", e);
    return json({ error: String(e) }, 500);
  }
});

function json(b: unknown, status = 200) {
  return new Response(JSON.stringify(b), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
