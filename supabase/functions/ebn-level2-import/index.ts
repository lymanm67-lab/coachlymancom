// Hub editors+: reads an uploaded document (text and/or page photos) and returns answers for the
// OUAA Level 2 form. Never saves anything; the browser fills only empty questions for review.
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";
import { generateResponse } from "npm:@lovable.dev/ai-gateway@0.1.13";
import { requireAuth } from "../_shared/authGuard.ts";
import { createAIGuard } from "../_shared/aiGuard.ts";
import { LEVEL2_SCHEMA, level2Instructions, normalizeImport, parseImportRequest } from "../_shared/tbarLevel2.ts";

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

  const auth = await requireAuth(req);
  if (!auth.ok || !auth.userId) return json({ error: "Please sign in." }, 401);
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
  const { data: rank } = await db.rpc("ebn_level_rank", { _uid: auth.userId });
  if (typeof rank !== "number" || rank < 3) return json({ error: "Only Hub editors can use this." }, 403);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "Invalid request" }, 400); }
  const parsed = parseImportRequest(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  const { text, images } = parsed.value;

  const guard = await createAIGuard({ req, functionName: "ebn-level2-import", model: MODEL, allowAnon: false });
  if (guard.quotaExceeded) return guard.quotaResponse!;
  const cacheKey = { text: await sha256(text), imgs: await Promise.all(images.map(sha256)) };
  const cached = await guard.getCached(cacheKey);
  if (cached) { await guard.logUsage(true); return json({ ...(cached as object), cached: true }); }

  const content: any[] = [];
  if (text) content.push({ type: "input_text", text: `Document text:\n${text}` });
  for (const image of images) content.push({ type: "input_image", image_url: image, detail: "high" });
  if (!text) content.push({ type: "input_text", text: "Read these document pages." });

  try {
    const res: any = await generateResponse({
      model: MODEL,
      instructions: level2Instructions(),
      input: [{ role: "user", content }],
      text: { format: { type: "json_schema", name: "ouaa_level2", schema: LEVEL2_SCHEMA, strict: true } },
      max_output_tokens: 4000,
    } as any);
    const out: string = res.output_text ?? (res.output ?? []).flatMap((o: any) => o.type === "message" ? o.content : [])
      .filter((c: any) => c.type === "output_text").map((c: any) => c.text).join("");
    let raw: Record<string, unknown> = {};
    try { raw = JSON.parse(out); } catch { return json({ error: "The AI couldn't read this document. Try a clearer copy." }, 422); }
    const answers = normalizeImport(raw);
    await guard.saveCache(cacheKey, { answers });
    await guard.logUsage(false);
    return json({ answers });
  } catch (e: any) {
    const status = Number(e?.httpStatus) || 500;
    console.error("[ebn-level2-import] AI call failed", e?.code ?? "", status);
    if (status === 402) return json({ error: "AI credits are used up. Add credits and try again." }, 402);
    if (status === 429) return json({ error: "The AI is busy. Wait a minute and try again." }, 429);
    return json({ error: "The AI couldn't read this document right now. Please try again." }, 500);
  }
});
