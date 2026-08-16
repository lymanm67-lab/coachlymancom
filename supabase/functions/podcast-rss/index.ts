import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.86.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE = "https://www.coachlyman.com";

function esc(s: string | null | undefined): string {
  if (!s) return "";
  return `<![CDATA[${String(s).replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

function escAttr(s: string | null | undefined): string {
  if (!s) return "";
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function fmtDuration(sec: number | null): string {
  const s = Math.max(0, Math.floor(sec || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(ss)}`;
}

/**
 * Apple and Spotify trust the declared enclosure type over the file contents,
 * so an MP4 announced as audio/mpeg plays back silent. Derive it from the URL.
 */
function enclosureType(url: string | null): string {
  const ext = (url || "").split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  if (ext === "m4a" || ext === "mp4" || ext === "m4v") return "audio/mp4";
  if (ext === "aac") return "audio/aac";
  if (ext === "ogg" || ext === "oga") return "audio/ogg";
  if (ext === "wav") return "audio/wav";
  return "audio/mpeg";
}



serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const url = new URL(req.url);
    const slug = url.searchParams.get("slug") || url.pathname.split("/").filter(Boolean).pop();
    if (!slug) return new Response("Missing slug", { status: 400, headers: corsHeaders });

    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: show, error: showErr } = await admin
      .from("podcast_shows")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (showErr || !show) {
      return new Response("Show not found", { status: 404, headers: corsHeaders });
    }

    const { data: episodes = [] } = await admin
      .from("podcast_episodes")
      .select("*")
      .eq("show_id", show.id)
      .eq("status", "published")
      .order("published_at", { ascending: false });

    const showLink = show.link || `${SITE}/podcast/${show.slug}`;
    const rssSelf = `${Deno.env.get("SUPABASE_URL")}/functions/v1/podcast-rss?slug=${show.slug}`;
    const cover = show.cover_url || `${SITE}/og-image.jpg`;
    const lastBuild = new Date(
      episodes?.[0]?.published_at || show.updated_at || show.created_at || Date.now(),
    ).toUTCString();

    const items = (episodes || []).map((ep: any) => {
      const epLink = `${SITE}/podcast/${show.slug}/${ep.slug}`;
      const epCover = ep.cover_url || cover;
      const pub = new Date(ep.published_at || ep.created_at).toUTCString();
      return `    <item>
      <title>${esc(ep.title)}</title>
      <link>${escAttr(epLink)}</link>
      <guid isPermaLink="false">${escAttr(ep.id)}</guid>
      <pubDate>${pub}</pubDate>
      <description>${esc(ep.description)}</description>
      <enclosure url="${escAttr(ep.audio_url)}" length="${ep.file_size_bytes || 0}" type="${enclosureType(ep.audio_url)}" />
      <itunes:author>${esc(show.author)}</itunes:author>
      <itunes:summary>${esc(ep.description)}</itunes:summary>
      <itunes:explicit>${ep.explicit ? "true" : "false"}</itunes:explicit>
      <itunes:duration>${fmtDuration(ep.duration_seconds)}</itunes:duration>
      <itunes:image href="${escAttr(epCover)}" />
      ${ep.episode_number != null ? `<itunes:episode>${ep.episode_number}</itunes:episode>` : ""}
      <itunes:season>${ep.season || 1}</itunes:season>
      <itunes:episodeType>${escAttr(ep.itunes_episode_type || "full")}</itunes:episodeType>
    </item>`;
    }).join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:podcast="https://podcastindex.org/namespace/1.0">
  <channel>
    <title>${esc(show.title)}</title>
    <link>${escAttr(showLink)}</link>
    <atom:link href="${escAttr(rssSelf)}" rel="self" type="application/rss+xml" />
    <description>${esc(show.description)}</description>
    <language>${escAttr(show.language || "en-us")}</language>
    <copyright>${esc(show.copyright || `© ${new Date().getFullYear()} ${show.author}`)}</copyright>
    <lastBuildDate>${lastBuild}</lastBuildDate>
    <generator>CoachLyman.com Podcast Studio</generator>
    <podcast:locked owner="${escAttr(show.owner_email || "")}">no</podcast:locked>
    <itunes:author>${esc(show.author)}</itunes:author>
    <itunes:type>${escAttr(show.itunes_type || "episodic")}</itunes:type>
    <itunes:summary>${esc(show.description)}</itunes:summary>
    <itunes:owner>
      <itunes:name>${esc(show.owner_name || show.author)}</itunes:name>
      <itunes:email>${esc(show.owner_email || "")}</itunes:email>
    </itunes:owner>
    <itunes:explicit>${show.explicit ? "true" : "false"}</itunes:explicit>
    <itunes:category text="${escAttr(show.category || "Business")}">
      ${show.subcategory ? `<itunes:category text="${escAttr(show.subcategory)}" />` : ""}
    </itunes:category>
    <itunes:image href="${escAttr(cover)}" />
    <image>
      <url>${escAttr(cover)}</url>
      <title>${esc(show.title)}</title>
      <link>${escAttr(showLink)}</link>
    </image>
${items}
  </channel>
</rss>`;

    return new Response(xml, {
      headers: {
        ...corsHeaders,
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      },
    });
  } catch (e) {
    console.error("podcast-rss error:", e);
    return new Response("Internal error", { status: 500, headers: corsHeaders });
  }
});
