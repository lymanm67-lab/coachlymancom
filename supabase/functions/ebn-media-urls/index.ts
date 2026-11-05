import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Signs Bobcat Hub photo paths, but only for files attached to published items.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  try {
    const { paths } = await req.json();
    if (!Array.isArray(paths)) return json({ error: "bad request" }, 400);
    const list = [...new Set(paths.filter((p) => typeof p === "string" && p.length < 300))].slice(0, 200) as string[];
    if (!list.length) return json({ urls: {} });
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");

    const [photos, albums, events] = await Promise.all([
      db.from("ebn_photos").select("path, ebn_albums!inner(published)").in("path", list).eq("ebn_albums.published", true),
      db.from("ebn_albums").select("cover_path").in("cover_path", list).eq("published", true),
      db.from("ebn_events").select("cover_path").in("cover_path", list).eq("published", true),
    ]);
    const allowed = new Set<string>([
      ...(photos.data ?? []).map((r: any) => r.path),
      ...(albums.data ?? []).map((r: any) => r.cover_path),
      ...(events.data ?? []).map((r: any) => r.cover_path),
    ]);
    const ok = list.filter((p) => allowed.has(p));
    if (!ok.length) return json({ urls: {} });
    const { data } = await db.storage.from("ebn-media").createSignedUrls(ok, 60 * 60 * 6);
    const urls: Record<string, string> = {};
    data?.forEach((d) => { if (d.path && d.signedUrl) urls[d.path] = d.signedUrl; });
    return json({ urls });
  } catch {
    return json({ error: "unavailable" }, 500);
  }
});
