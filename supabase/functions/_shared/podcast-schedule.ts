// Shared helpers for podcast calendar sync + guest reminders.

export const NY_TZ = "America/New_York";

export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-cron-secret, x-internal-secret",
};

export function nyParts(d: Date) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: NY_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const p: Record<string, string> = {};
  for (const part of f.formatToParts(d)) p[part.type] = part.value;
  return p;
}

/** Milliseconds to add to a UTC instant to get the wall-clock instant in New York. */
export function nyOffsetMs(d: Date) {
  const p = nyParts(d);
  const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute);
  return asUTC - d.getTime();
}

/** 8:00 AM Eastern on the same calendar day (Eastern) as `start`. */
export function dayOf8amET(start: Date) {
  const p = nyParts(start);
  const offset = nyOffsetMs(start);
  return new Date(Date.UTC(+p.year, +p.month - 1, +p.day, 8, 0) - offset);
}

export function formatET(d: Date) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: NY_TZ,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(d);
}

export type OffsetKey = "7d" | "3d" | "day_of" | "1h";

export const OFFSETS: { key: OffsetKey; label: string }[] = [
  { key: "7d", label: "one week out" },
  { key: "3d", label: "three days out" },
  { key: "day_of", label: "today" },
  { key: "1h", label: "in one hour" },
];

/** When a given reminder should fire for a session starting at `start`. */
export function dueAt(key: OffsetKey, start: Date): Date {
  switch (key) {
    case "7d":
      return new Date(start.getTime() - 7 * 86400000);
    case "3d":
      return new Date(start.getTime() - 3 * 86400000);
    case "day_of":
      return dayOf8amET(start);
    case "1h":
      return new Date(start.getTime() - 3600000);
  }
}

export const ADMIN_CC = ["lymanm67@gmail.com", "info@focuseddriven.com"];
export const SESSION_MINUTES = 75;

export function sessionEnd(start: Date, endAt?: string | null) {
  if (endAt) return new Date(endAt);
  return new Date(start.getTime() + SESSION_MINUTES * 60000);
}

/** Admin-or-cron authorization used by both podcast scheduling functions. */
export async function authorize(req: Request, admin: any): Promise<boolean> {
  const cronSecret = req.headers.get("x-cron-secret");
  if (cronSecret && cronSecret === Deno.env.get("CRON_SECRET")) return true;
  const internal = req.headers.get("x-internal-secret");
  if (internal && internal === Deno.env.get("BROADCAST_CRON_TOKEN")) return true;

  const authHeader = req.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) return false;
  const token = authHeader.replace("Bearer ", "");
  const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
  const userClient = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_ANON_KEY")!,
    { global: { headers: { Authorization: authHeader } } },
  );
  const { data: claims } = await userClient.auth.getClaims(token);
  const uid = claims?.claims?.sub;
  if (!uid) return false;
  const { data: role } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", uid)
    .eq("role", "admin")
    .maybeSingle();
  return !!role;
}
