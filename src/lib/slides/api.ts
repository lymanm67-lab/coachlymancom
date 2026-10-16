import { supabase } from "@/integrations/supabase/client";
import { SlidesSchema, type Slide } from "./schema";

const FN_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/deck-generate`;

async function authHeaders() {
  const { data } = await supabase.auth.getSession();
  return {
    "Content-Type": "application/json",
    apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${data.session?.access_token ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
  };
}

async function errorFrom(resp: Response) {
  const body = await resp.json().catch(() => ({}));
  return new Error(body?.error || `Request failed (${resp.status})`);
}

export interface GenerateSettings { source: string; audience: string; goal: string; tone: string; slideCount: number; images: boolean; }
export interface GeneratedDeck { title: string; missingFacts: string[]; slides: Slide[] }

export async function streamGenerate(settings: GenerateSettings, signal: AbortSignal, onProgress: (chars: number) => void): Promise<GeneratedDeck & { cached?: boolean }> {
  const resp = await fetch(FN_URL, { method: "POST", signal, headers: await authHeaders(), body: JSON.stringify({ action: "generate", ...settings }) });
  if (!resp.ok || !resp.body) throw await errorFrom(resp);
  const reader = resp.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf("\n\n")) >= 0) {
      const chunk = buf.slice(0, i).trim();
      buf = buf.slice(i + 2);
      if (!chunk.startsWith("data:")) continue;
      const ev = JSON.parse(chunk.slice(5).trim());
      if (ev.type === "progress") onProgress(ev.chars);
      else if (ev.type === "error") throw new Error(ev.message || "Generation failed");
      else if (ev.type === "deck") {
        const parsed = SlidesSchema.safeParse(ev.deck.slides);
        if (!parsed.success) throw new Error("The AI returned slides that did not pass validation. Please try again.");
        return { title: ev.deck.title, missingFacts: ev.deck.missingFacts || [], slides: parsed.data, cached: ev.cached };
      }
    }
  }
  throw new Error("Generation ended without a deck. Please try again.");
}

export async function rewriteSlide(slide: Slide, style: "shorter" | "punchier" | "formal", signal?: AbortSignal): Promise<Slide> {
  const resp = await fetch(FN_URL, { method: "POST", signal, headers: await authHeaders(), body: JSON.stringify({ action: "rewrite", slide, style }) });
  if (!resp.ok) throw await errorFrom(resp);
  const { slide: out } = await resp.json();
  const parsed = SlidesSchema.safeParse([out]);
  if (!parsed.success) throw new Error("Rewrite did not pass validation.");
  return parsed.data[0];
}

export async function generateSlideImage(deckId: string, prompt: string, signal?: AbortSignal): Promise<{ path: string; url?: string }> {
  const resp = await fetch(FN_URL, { method: "POST", signal, headers: await authHeaders(), body: JSON.stringify({ action: "image", deckId, prompt }) });
  if (!resp.ok) throw await errorFrom(resp);
  return resp.json();
}

export async function ownerImageUrls(paths: string[]): Promise<Record<string, string>> {
  if (!paths.length) return {};
  const { data } = await supabase.storage.from("deck-images").createSignedUrls(paths, 3600);
  const out: Record<string, string> = {};
  data?.forEach((d) => { if (d.signedUrl && d.path) out[d.path] = d.signedUrl; });
  return out;
}

export async function publicImageUrls(slug: string): Promise<Record<string, string>> {
  const resp = await fetch(FN_URL, { method: "POST", headers: await authHeaders(), body: JSON.stringify({ action: "public_images", slug }) });
  if (!resp.ok) return {};
  return (await resp.json()).urls || {};
}

export interface DeckRow {
  id: string; user_id: string; title: string; theme: string; slides: unknown; revision: number;
  share_slug: string | null; is_public: boolean; view_count: number; updated_at: string; created_at: string;
  settings: any; outline_input: string | null;
}

/** Saves only if the server revision still matches. Returns new revision, or "conflict". */
export async function saveDeck(id: string, revision: number, patch: { title?: string; theme?: string; slides?: Slide[] }): Promise<number | "conflict"> {
  const { data, error } = await supabase
    .from("generated_decks")
    .update({ ...(patch as any), revision: revision + 1 })
    .eq("id", id)
    .eq("revision", revision)
    .select("revision");
  if (error) throw error;
  if (!data || data.length === 0) return "conflict";
  return data[0].revision as number;
}

export interface AssistMessage { role: "user" | "assistant"; content: string }
export interface AssistResult { reply: string; changed: boolean; title: string; slides: Slide[]; cached?: boolean }
export async function assistDeck(args: { title: string; slides: Slide[]; selected: number; messages: AssistMessage[] }, signal?: AbortSignal): Promise<AssistResult> {
  const resp = await fetch(FN_URL, { method: "POST", signal, headers: await authHeaders(), body: JSON.stringify({ action: "assist", ...args }) });
  if (!resp.ok) throw await errorFrom(resp);
  const r = await resp.json();
  if (!r.changed) return { ...r, slides: args.slides };
  const parsed = SlidesSchema.safeParse(r.slides);
  if (!parsed.success) throw new Error("The assistant's slides did not pass validation. Try rephrasing.");
  return { ...r, slides: parsed.data };
}
