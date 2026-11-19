// Admin-only: reads an affiliate flyer image and/or pasted Facebook post and returns
// Bobcat Hub event fields for the admin to review. Never saves or publishes anything.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { generateResponse } from "npm:@lovable.dev/ai-gateway@0.1.13";
import { requireAuth } from "../_shared/authGuard.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { FLYER_SCHEMA, flyerInstructions, normalizeFlyerEvent, parseFlyerRequest } from "../_shared/flyerRules.ts";

const MODEL = "openai/gpt-6-astra";
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function sha256(text: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const auth = await requireAuth(req, { requireAdmin: true });
  if (!auth.ok) return json({ error: auth.error }, auth.status);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const parsed = parseFlyerRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const { image, text } = parsed.value;

  const guard = await createAIGuard({ req, functionName: "ebn-flyer-import", model: MODEL, allowAnon: false });
  if (guard.quotaExceeded) return guard.quotaResponse!;

  const todayNy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  const cacheKey = { img: image ? await sha256(image) : null, text, todayNy };
  const cached = await guard.getCached(cacheKey);
  if (cached) { await guard.logUsage(true); return json({ ...(cached as object), cached: true }); }

  const content: any[] = [];
  if (text) content.push({ type: "input_text", text: `Facebook post text:\n${text}` });
  if (image) content.push({ type: "input_image", image_url: image, detail: "high" });
  if (!text) content.push({ type: "input_text", text: "Read this event flyer." });

  try {
    const res: any = await generateResponse({
      model: MODEL,
      instructions: flyerInstructions(todayNy),
      input: [{ role: "user", content }],
      text: { format: { type: "json_schema", name: "ebn_event", schema: FLYER_SCHEMA, strict: true } },
      max_output_tokens: 1500,
    } as any);
    const out: string = res.output_text ?? (res.output ?? []).flatMap((o: any) => o.type === "message" ? o.content : [])
      .filter((c: any) => c.type === "output_text").map((c: any) => c.text).join("");
    let raw: Record<string, unknown> = {};
    try { raw = JSON.parse(out); } catch { return json({ error: "The AI couldn't read this flyer. Try a clearer image or paste the post text." }, 422); }
    const event = normalizeFlyerEvent(raw);
    await guard.saveCache(cacheKey, { event });
    await guard.logUsage(false);
    return json({ event });
  } catch (e: any) {
    const status = Number(e?.httpStatus) || 500;
    console.error("[ebn-flyer-import] AI call failed", e?.code ?? "", status);
    if (status === 402) return json({ error: "AI credits are used up. Add credits and try again." }, 402);
    if (status === 429) return json({ error: "The AI is busy. Wait a minute and try again." }, 429);
    return json({ error: "The AI couldn't read this flyer right now. Please try again." }, 500);
  }
});
