import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

export const posCors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

export function posJson(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...posCors, "Content-Type": "application/json" },
  });
}

export function adminClient() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
}

/** Validates the caller JWT and returns their user id, or null. */
export async function requireUser(req: Request): Promise<string | null> {
  const auth = req.headers.get("Authorization");
  if (!auth?.startsWith("Bearer ")) return null;
  const { data } = await adminClient().auth.getUser(auth.replace("Bearer ", ""));
  return data.user?.id ?? null;
}

/** Confirms the user owns the project; returns the project row or null. */
export async function ownedProject(userId: string, projectId: string) {
  const { data } = await adminClient()
    .from("pos_projects")
    .select("*, brand:pos_brands(*)")
    .eq("id", projectId)
    .eq("user_id", userId)
    .maybeSingle();
  return data;
}
