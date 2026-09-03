import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const PLAYLIST_MAP: Record<string, string> = {
  bglo: "YT_PLAYLIST_BGLO",
  sacred_greeks: "YT_PLAYLIST_SACRED_GREEKS",
  dodd: "YT_PLAYLIST_DODD",
  personal_dev: "YT_PLAYLIST_PERSONAL_DEV",
};

async function getAccessToken(): Promise<string> {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID")!;
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET")!;
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN")!;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    if (err.includes("invalid_grant")) {
      throw new Error(
        "YouTube connection expired. The saved Google refresh token was revoked or is no longer valid. Reconnect the YouTube account and save a new GOOGLE_REFRESH_TOKEN."
      );
    }
    throw new Error(`Failed to refresh access token: ${err}`);
  }


  const data = await res.json();
  return data.access_token;
}

// YouTube rejects tags containing <, > or quotes, empty tags, and a combined
// tag length over 500 characters. Clean and cap before sending.
function sanitizeTags(input: unknown): string[] {
  const raw = Array.isArray(input) ? input : [];
  const out: string[] = [];
  let total = 0;
  for (const item of raw) {
    const tag = String(item ?? "")
      .replace(/["'<>]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60);
    if (!tag) continue;
    if (out.includes(tag)) continue;
    const cost = tag.length + (tag.includes(" ") ? 2 : 0) + 1;
    if (total + cost > 480) break;
    total += cost;
    out.push(tag);
    if (out.length >= 30) break;
  }
  return out;
}


async function uploadVideoToYouTube(
  accessToken: string,
  videoUrl: string,
  title: string,
  description: string,
  tags: string[],
  categoryId: string = "22", // People & Blogs
  privacyStatus: string = "public"
): Promise<{ videoId: string }> {
  // Download the video file
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) {
    throw new Error(`Failed to download video from ${videoUrl}`);
  }
  const videoBlob = await videoRes.blob();

  // Build metadata
  const metadata = {
    snippet: {
      title,
      description,
      tags,
      categoryId,
    },
    status: {
      privacyStatus,
      selfDeclaredMadeForKids: false,
    },
  };

  // Use resumable upload
  const initRes = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Length": String(videoBlob.size),
        "X-Upload-Content-Type": videoBlob.type || "video/mp4",
      },
      body: JSON.stringify(metadata),
    }
  );

  if (!initRes.ok) {
    const err = await initRes.text();
    throw new Error(`Failed to initiate upload: ${err}`);
  }

  const uploadUrl = initRes.headers.get("Location");
  if (!uploadUrl) {
    throw new Error("No upload URL returned from YouTube");
  }

  // Upload the video bytes
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": videoBlob.type || "video/mp4",
      "Content-Length": String(videoBlob.size),
    },
    body: videoBlob,
  });

  if (!uploadRes.ok) {
    const err = await uploadRes.text();
    throw new Error(`Failed to upload video: ${err}`);
  }

  const result = await uploadRes.json();
  return { videoId: result.id };
}

async function setThumbnail(
  accessToken: string,
  videoId: string,
  thumbnailUrl: string,
): Promise<void> {
  const imgRes = await fetch(thumbnailUrl);
  if (!imgRes.ok) throw new Error("Failed to download the thumbnail image");
  const blob = await imgRes.blob();
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": blob.type || "image/jpeg",
      },
      body: blob,
    },
  );
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to set thumbnail: ${err}`);
  }
  await res.text();
}

async function addToPlaylist(
  accessToken: string,
  videoId: string,
  playlistId: string
): Promise<void> {
  const res = await fetch(
    "https://www.googleapis.com/youtube/v3/playlistItems?part=snippet",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        snippet: {
          playlistId,
          resourceId: {
            kind: "youtube#video",
            videoId,
          },
        },
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Failed to add to playlist: ${err}`);
  }
  await res.text(); // consume body
}


Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Validate auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = claimsData.claims.sub;

    // Check admin role
    const { data: roleData } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();

    if (!roleData) {
      return new Response(
        JSON.stringify({ error: "Admin access required" }),
        { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const body = await req.json();
    const {
      video_url,
      title,
      description = "",
      tags = [],
      playlist_key,
      playlist_id,
      thumbnail_url,
      category_id = "22",
      privacy_status = "public",
    } = body;


    if (!video_url || !title) {
      return new Response(
        JSON.stringify({ error: "video_url and title are required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Input validation
    if (typeof video_url !== "string" || video_url.length > 2000 || !video_url.startsWith("http")) {
      return new Response(JSON.stringify({ error: "video_url must be a valid URL" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof title !== "string" || title.length > 200) {
      return new Response(JSON.stringify({ error: "title must be under 200 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (description && (typeof description !== "string" || description.length > 5000)) {
      return new Response(JSON.stringify({ error: "description must be under 5000 characters" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (tags && (!Array.isArray(tags) || tags.length > 50)) {
      return new Response(JSON.stringify({ error: "tags must be an array of max 50 items" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (category_id && !/^\d{1,3}$/.test(String(category_id))) {
      return new Response(JSON.stringify({ error: "category_id must be a numeric YouTube category id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (playlist_id && (typeof playlist_id !== "string" || playlist_id.length > 100)) {
      return new Response(JSON.stringify({ error: "playlist_id must be a valid YouTube playlist id" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (thumbnail_url && (typeof thumbnail_url !== "string" || !thumbnail_url.startsWith("http") || thumbnail_url.length > 2000)) {
      return new Response(JSON.stringify({ error: "thumbnail_url must be a valid URL" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Get YouTube access token
    const accessToken = await getAccessToken();

    // Upload video
    const { videoId } = await uploadVideoToYouTube(
      accessToken,
      video_url,
      title,
      description,
      sanitizeTags(tags),
      String(category_id),
      privacy_status
    );

    // Custom thumbnail (needs a verified channel; failures should not fail the upload)
    let thumbnailWarning: string | null = null;
    if (thumbnail_url) {
      try {
        await setThumbnail(accessToken, videoId, thumbnail_url);
      } catch (e) {
        thumbnailWarning = e instanceof Error ? e.message : "Thumbnail could not be set";
      }
    }

    // Add to playlist if specified
    let playlistResult = null;
    const resolvedPlaylistId =
      (typeof playlist_id === "string" && playlist_id.trim()) ||
      (playlist_key && PLAYLIST_MAP[playlist_key] ? Deno.env.get(PLAYLIST_MAP[playlist_key]) : undefined);
    if (resolvedPlaylistId) {
      await addToPlaylist(accessToken, videoId, resolvedPlaylistId);
      playlistResult = { playlist_key: playlist_key || null, playlist_id: resolvedPlaylistId };
    }



    // Log to audit
    await supabase.from("audit_log").insert({
      actor_id: userId,
      event_type: "youtube_upload",
      metadata_json: {
        video_id: videoId,
        title,
        playlist_key: playlist_key || null,
        privacy_status,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        video_id: videoId,
        youtube_url: `https://www.youtube.com/watch?v=${videoId}`,
        playlist: playlistResult,
        thumbnail_warning: thumbnailWarning,
      }),

      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("YouTube upload error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Upload failed" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
