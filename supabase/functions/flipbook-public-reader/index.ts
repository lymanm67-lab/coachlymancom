import { createClient } from "npm:@supabase/supabase-js@2";
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

// Public, read-only page rendering. Never signs or returns source PDFs.
Deno.serve(async (req) => {
  const headers = { ...corsHeaders, "Cache-Control": "no-store" };
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  const fail = (status: number) => new Response("Flipbook unavailable", { status, headers });
  if (req.method !== "GET") return fail(405);
  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug");
    const page = url.searchParams.get("page");
    if (!slug || !/^[a-zA-Z0-9_-]{1,200}$/.test(slug)) return fail(400);
    const db = createClient(Deno.env.get("SUPABASE_URL") ?? "", Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "");
    const { data, error } = await db.from("flipbooks")
      .select("id,slug,title,description,page_count,page_image_urls")
      .eq("slug", slug).eq("published", true).maybeSingle();
    if (error || !data) return fail(404);
    const pages = Array.isArray(data.page_image_urls) ? data.page_image_urls : [];
    const endpoint = `${Deno.env.get("SUPABASE_URL")}/functions/v1/flipbook-public-reader?slug=${encodeURIComponent(slug)}`;
    if (page === null) return Response.json({
      id: data.id, slug: data.slug, title: data.title, description: data.description,
      page_count: pages.length, published: true, source_pdf_url: null,
      cover_image_url: pages.length ? `${endpoint}&page=0` : null,
      page_image_urls: pages.map((_: unknown, i: number) => `${endpoint}&page=${i}`),
    }, { headers });
    if (!/^\d{1,5}$/.test(page)) return fail(400);
    const stored = pages[Number(page)];
    if (typeof stored !== "string") return fail(404);
    let path = stored;
    if (/^https?:\/\//.test(stored)) {
      const source = new URL(stored);
      if (source.origin !== new URL(Deno.env.get("SUPABASE_URL") ?? "").origin) return fail(404);
      const match = source.pathname.match(/^\/storage\/v1\/object\/(?:public\/|sign\/|authenticated\/)?flipbooks\/(.+)$/);
      if (!match) return fail(404);
      path = decodeURIComponent(match[1]);
    } else path = path.replace(/^flipbooks\//, "");
    if (!path.startsWith(`${slug}/`) || path.split("/").some(p => p === ".." || p === ".") || !/\.(png|jpe?g|webp)$/i.test(path)) return fail(404);
    const { data: image, error: imageError } = await db.storage.from("flipbooks").download(path);
    if (imageError || !image) return fail(404);
    return new Response(image, { headers: { ...headers, "Content-Type": /\.png$/i.test(path) ? "image/png" : /\.webp$/i.test(path) ? "image/webp" : "image/jpeg", "X-Content-Type-Options": "nosniff" } });
  } catch { return fail(500); }
});