import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { requireAuth, guardFail } from "../_shared/authGuard.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const __auth = await requireAuth(req, { requireAdmin: true, allowInternalSecret: true });
  if (!__auth.ok) return guardFail(__auth, corsHeaders);

  try {
    const { url } = await req.json();
    if (!url) return new Response(JSON.stringify({ error: "No URL" }), { status: 400, headers: corsHeaders });

    let target: URL;
    try { target = new URL(String(url)); } catch { return new Response(JSON.stringify({ error: "Invalid URL" }), { status: 400, headers: corsHeaders }); }
    const h = target.hostname.toLowerCase();
    if (!["http:", "https:"].includes(target.protocol) || h === "localhost" || h.endsWith(".internal") || h.endsWith(".local") ||
        /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(h) || h.includes(":") || h === "metadata.google.internal") {
      return new Response(JSON.stringify({ error: "URL not allowed" }), { status: 400, headers: corsHeaders });
    }
    const res = await fetch(target.toString(), {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MetaFetcher/1.0)" },
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    const html = await res.text();

    const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
      html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["']/i) ||
      html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']*)["']/i);
    const ogTitleMatch =
      html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']*)["']/i);

    const title = (ogTitleMatch?.[1] || titleMatch?.[1] || "").trim().substring(0, 100);
    const description = (descMatch?.[1] || "").trim().substring(0, 200);

    return new Response(JSON.stringify({ title, description }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ title: "", description: "", error: e.message }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
