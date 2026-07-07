// Weekly automated newsletter: AI drafts an issue, schedules it in Beehiiv,
// and logs it in newsletter_issues. Triggered by pg_cron on Mondays.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

// Rotating weekly themes tied to the I WILL framework
const THEMES = [
  { pillar: "Intention", topic: "Designing your week with clear intention instead of reacting to chaos" },
  { pillar: "Worth", topic: "Charging what you are worth without apology or guilt" },
  { pillar: "Integrity", topic: "Keeping promises to yourself as the foundation of real leadership" },
  { pillar: "Learning", topic: "Turning a recent failure or rejection into a repeatable lesson" },
  { pillar: "Leverage", topic: "One system, hire, or automation that will free 5 hours this week" },
];

const SYSTEM = `You write "The I WILL Letter" by Dr. Lyman Montgomery for entrepreneurs and founders.
Voice: direct, motivating, no fluff. NEVER use em-dashes or en-dashes; use periods or commas.
Structure with these H2 sections: "The Shift", "The Story", "The Move" (one concrete action), "From the Studio" (tie in the I Can't to I WILL podcast).
Length: 600-900 words. Return clean semantic HTML (h2, p, ul, blockquote). No <html>/<body> wrappers.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const providedSecret = req.headers.get("x-internal-secret") ?? "";
    if (!serviceKey || providedSecret !== serviceKey) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      serviceKey,
    );

    // Pick theme by ISO week so it rotates deterministically
    const week = Math.floor(Date.now() / (7 * 24 * 3600 * 1000));
    const theme = THEMES[week % THEMES.length];

    // 1. Draft with AI
    const aiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!aiKey) return json({ error: "LOVABLE_API_KEY missing" }, 500);

    const draftResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${aiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `This week's pillar: ${theme.pillar}.\nTopic: ${theme.topic}\n\nDraft the full issue as HTML.` },
        ],
      }),
    });
    if (!draftResp.ok) {
      const t = await draftResp.text();
      console.error("ai draft failed", draftResp.status, t);
      return json({ error: `AI ${draftResp.status}` }, 500);
    }
    const draftData = await draftResp.json();
    const html: string = (draftData?.choices?.[0]?.message?.content ?? "").replace(/[—–]/g, ",");

    // 2. Title + subject
    const title = `${theme.pillar}: ${theme.topic.split(" ").slice(0, 6).join(" ")}`;
    const subject_line = title.length > 55 ? title.slice(0, 52) + "..." : title;
    const preview_text = `This week on ${theme.pillar}. One shift, one story, one move.`;

    // 3. Try to push to Beehiiv as a draft. If Beehiiv rejects (non-enterprise plan
    // or bad publication id), we still save the draft locally.
    const bhKey = Deno.env.get("BEEHIIV_API_KEY");
    const rawPubId = (Deno.env.get("BEEHIIV_PUBLICATION_ID") ?? "").trim();
    const pubId = rawPubId.startsWith("pub_") ? rawPubId : (rawPubId ? `pub_${rawPubId}` : "");
    const pubIdValid = /^pub_[0-9a-fA-F-]+$/.test(pubId);

    let beehiivId: string | null = null;
    let beehiivError: string | null = null;

    if (bhKey && pubIdValid) {
      const bhResp = await fetch(`https://api.beehiiv.com/v2/publications/${pubId}/posts`, {
        method: "POST",
        headers: { Authorization: `Bearer ${bhKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject_line,
          preview_text,
          body_content: html,
          status: "draft",
          email_settings: { email_subject_line: subject_line, preview_text },
        }),
      });
      const bhResult = await bhResp.json().catch(() => ({}));
      if (bhResp.ok) {
        beehiivId = bhResult?.data?.id ?? null;
      } else {
        beehiivError = bhResult?.errors?.[0]?.message || `Beehiiv ${bhResp.status}`;
        console.warn("beehiiv draft skipped", beehiivError);
      }
    } else if (bhKey && !pubIdValid) {
      beehiivError = "BEEHIIV_PUBLICATION_ID is not in required format pub_<uuid>";
      console.warn(beehiivError);
    }

    // 4. Always save to newsletter_issues so it's reviewable in the app.
    // Match the actual schema: title_line1/title_line2, excerpt, body_markdown,
    // published (bool), data_json for extra metadata.
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70)}-${Date.now().toString(36)}`;
    const today = new Date().toISOString().slice(0, 10);
    const { error: insertErr } = await supabase.from("newsletter_issues").insert({
      slug,
      title_line1: theme.pillar,
      title_line2: theme.topic,
      excerpt: preview_text,
      body_markdown: html,
      theme: theme.pillar,
      issue_date: today,
      published: false,
      data_json: {
        source: "newsletter-auto-weekly",
        subject_line,
        preview_text,
        pillar: theme.pillar,
        beehiiv_post_id: beehiivId,
        beehiiv_error: beehiivError,
      },
    });
    if (insertErr) {
      console.error("newsletter_issues insert failed", insertErr.message);
      return json({ error: `save failed: ${insertErr.message}`, beehiiv_id: beehiivId, beehiiv_error: beehiivError }, 500);
    }

    console.log("weekly newsletter drafted", { title, slug, beehiivId, beehiivError });
    return json({ ok: true, title, slug, beehiiv_id: beehiivId, beehiiv_error: beehiivError });
  } catch (e) {
    console.error("weekly automation failed", e);
    return json({ error: String((e as Error).message || e) }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
