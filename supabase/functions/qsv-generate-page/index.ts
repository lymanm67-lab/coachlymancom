// Generates a landing page config for a ScreenDrop video from its transcript.
// Admin only. Quota-checked and cached via the shared AI guard.
import { createAIGuard, corsHeaders } from "../_shared/aiGuard.ts";
import { requireAuth } from "../_shared/authGuard.ts";

const MODEL = "google/gemini-3.6-flash";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const SCHEMA = {
  type: "object",
  properties: {
    eyebrow: { type: "string", description: "Short kicker, max 6 words" },
    headline: { type: "string", description: "Punchy page headline, max 12 words" },
    subheadline: { type: "string", description: "One or two sentences of supporting copy" },
    bullets: {
      type: "array",
      items: { type: "string" },
      description: "3 to 5 short benefit or takeaway bullets",
    },
    ctas: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          url: { type: "string" },
          style: { type: "string", enum: ["primary", "secondary"] },
        },
        required: ["label", "url", "style"],
        additionalProperties: false,
      },
    },
    leadFormHeading: { type: "string" },
    leadFormSubtext: { type: "string" },
    closingNote: { type: "string" },
  },
  required: ["eyebrow", "headline", "subheadline", "bullets", "ctas", "leadFormHeading", "leadFormSubtext", "closingNote"],
  additionalProperties: false,
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const auth = await requireAuth(req, { requireAdmin: true });
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  let body: { video_id?: string; primary_cta_url?: string; tone?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }
  const videoId = (body.video_id ?? "").trim();
  if (!videoId) return json({ error: "video_id is required" }, 400);

  const guard = await createAIGuard({ req, functionName: "qsv-generate-page", model: MODEL, allowAnon: false });
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const { data: video, error: vErr } = await guard.supabase
    .from("quick_send_videos")
    .select("id, title, transcript_text, transcript_summary, cta_label, cta_url, recipient_hint")
    .eq("id", videoId)
    .maybeSingle();
  if (vErr || !video) return json({ error: "Video not found" }, 404);

  const transcript = (video.transcript_text ?? video.transcript_summary ?? "").slice(0, 8000);
  if (!transcript.trim()) {
    return json({ error: "This video has no transcript yet. Wait for transcription to finish, then try again." }, 400);
  }

  const primaryCtaUrl = (body.primary_cta_url ?? video.cta_url ?? "/book").trim();
  const payload = { transcript, title: video.title, primaryCtaUrl, tone: body.tone ?? "direct" };

  const cached = await guard.getCached(payload);
  if (cached) {
    await guard.logUsage(true);
    return guard.cachedResponse(cached);
  }

  const key = Deno.env.get("LOVABLE_API_KEY");
  if (!key) return json({ error: "AI is not configured" }, 500);

  const system = [
    "You write high-converting landing page copy for a personal video message.",
    "Audience: entrepreneurs, founders, and operators. Tone: clear, direct, motivating. No jargon.",
    "Never use em dashes or en dashes. Use plain hyphens or rewrite the sentence.",
    "Base every claim on the transcript. Do not invent facts, numbers, or offers.",
    `Use ${primaryCtaUrl} as the URL for the primary call to action.`,
    "Return 1 primary CTA and at most 1 secondary CTA.",
  ].join(" ");

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: system },
        {
          role: "user",
          content: `Video title: ${video.title}\n\nTranscript:\n${transcript}\n\nWrite the landing page copy.`,
        },
      ],
      tools: [{ type: "function", function: { name: "build_page", description: "Return the landing page copy", parameters: SCHEMA } }],
      tool_choice: { type: "function", function: { name: "build_page" } },
    }),
  });

  if (res.status === 429) return json({ error: "AI rate limit reached. Try again shortly." }, 429);
  if (res.status === 402) return json({ error: "AI credits exhausted. Add credits in workspace settings." }, 402);
  if (!res.ok) {
    const text = await res.text();
    console.error("[qsv-generate-page] gateway error", res.status, text);
    return json({ error: "AI request failed" }, 502);
  }

  const data = await res.json();
  const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
  if (!args) return json({ error: "AI returned no content" }, 502);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(args);
  } catch {
    return json({ error: "AI returned invalid content" }, 502);
  }

  const clean = (s: unknown) => String(s ?? "").replace(/[\u2014\u2013]/g, "-").trim();
  const pageConfig = {
    enabled: true,
    eyebrow: clean(parsed.eyebrow),
    headline: clean(parsed.headline),
    subheadline: clean(parsed.subheadline),
    bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 6).map(clean) : [],
    ctas: Array.isArray(parsed.ctas)
      ? parsed.ctas.slice(0, 2).map((c: any) => ({
          label: clean(c?.label) || video.cta_label || "Book a call",
          url: String(c?.url ?? primaryCtaUrl),
          style: c?.style === "secondary" ? "secondary" : "primary",
        }))
      : [{ label: video.cta_label ?? "Book a call", url: primaryCtaUrl, style: "primary" }],
    bookingHeading: "Grab a time that works for you",
    bookingEmbedUrl: "",
    leadForm: {
      enabled: true,
      heading: clean(parsed.leadFormHeading) || "Want the details?",
      subtext: clean(parsed.leadFormSubtext),
      buttonLabel: "Send it to me",
      askPhone: false,
      askMessage: true,
    },
    attachments: [],
    closingNote: clean(parsed.closingNote),
  };

  const result = { page_config: pageConfig };
  await guard.saveCache(payload, result);
  await guard.logUsage(false);
  return json(result);
});
