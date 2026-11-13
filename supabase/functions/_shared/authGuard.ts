// Shared auth helpers for edge functions.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

export type GuardResult =
  | { ok: true; userId: string | null; viaInternalSecret: boolean }
  | { ok: false; status: number; error: string };

function internalSecretOk(req: Request): boolean {
  let provided = req.headers.get("x-internal-secret") ?? "";
  if (!provided) {
    // Server-to-server calls may pass the service role key as a Bearer token.
    const bearer = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    if (bearer && serviceRoleKey && bearer === serviceRoleKey) provided = bearer;
  }
  if (!provided) return false;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN") ?? "";
  return (!!serviceRoleKey && provided === serviceRoleKey) ||
         (!!cronToken && provided === cronToken);
}

/**
 * Requires a valid Supabase user JWT. When `requireAdmin` is true the user must
 * also hold the 'admin' role. When `allowInternalSecret` is true, a valid
 * x-internal-secret header (service role key or cron token) also passes.
 */
export async function requireAuth(
  req: Request,
  opts: { requireAdmin?: boolean; allowInternalSecret?: boolean } = {},
): Promise<GuardResult> {
  if (opts.allowInternalSecret && internalSecretOk(req)) {
    return { ok: true, userId: null, viaInternalSecret: true };
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }
  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) return { ok: false, status: 401, error: "Unauthorized" };

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
  const client = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const { data, error } = await client.auth.getUser(token);
  const userId = data?.user?.id ?? null;
  if (error || !userId) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  if (opts.requireAdmin) {
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const admin = serviceKey
      ? createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } })
      : client;
    const { data: isAdmin, error: roleErr } = await admin.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (roleErr || isAdmin !== true) {
      return { ok: false, status: 403, error: "Forbidden" };
    }
  }

  return { ok: true, userId, viaInternalSecret: false };
}

/** Standard JSON error response for a failed guard. */
export function guardFail(
  g: { status: number; error: string },
  cors: Record<string, string>,
): Response {
  return new Response(JSON.stringify({ error: g.error }), {
    status: g.status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}
