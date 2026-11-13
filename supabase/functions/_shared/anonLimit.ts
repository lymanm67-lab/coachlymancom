// Per-visitor hourly cap for public (signed-out) use of paid services.
// Signed-in users skip this; they are covered by the daily AI quota.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function sha(text: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}

export async function anonHourlyLimit(
  req: Request, fn: string, maxPerHour: number, cors: Record<string, string>,
): Promise<Response | null> {
  const url = Deno.env.get("SUPABASE_URL")!;
  const sb = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const bearer = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (bearer) {
    const { data } = await sb.auth.getUser(bearer).catch(() => ({ data: { user: null } }));
    if (data?.user) return null;
  }
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("cf-connecting-ip") || "unknown";
  const bucket = `ai:${fn}:${await sha(ip)}`;
  const since = new Date(Date.now() - 3600_000).toISOString();
  const { count } = await sb.from("contact_rate_limits").select("id", { count: "exact", head: true })
    .eq("ip_address", bucket).gte("created_at", since);
  if ((count ?? 0) >= maxPerHour) {
    return new Response(JSON.stringify({ error: "You've reached the free limit for now. Please try again in an hour, or sign in." }),
      { status: 429, headers: { ...cors, "Content-Type": "application/json" } });
  }
  await sb.from("contact_rate_limits").insert({ ip_address: bucket });
  return null;
}

/** Keep only user/assistant chat turns with string content, so callers can't inject system instructions. */
export function safeChat(messages: unknown, maxChars = 4000): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: String(m.content).slice(0, maxChars) }));
}
