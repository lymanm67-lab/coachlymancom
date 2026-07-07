import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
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
    throw new Error(`Failed to refresh access token: ${err}`);
  }

  const data = await res.json();
  return data.access_token;
}

async function uploadVideoToYouTube(
  accessToken: string,
  videoUrl: string,
  title: string,
  description: string,
  tags: string[],
  categoryId: string,
  privacyStatus: string
): Promise<{ videoId: string }> {
  const videoRes = await fetch(videoUrl);
  if (!videoRes.ok) throw new Error(`Failed to download video from ${videoUrl}`);
  const videoBlob = await videoRes.blob();

  const metadata = {
    snippet: { title, description, tags, categoryId },
    status: { privacyStatus, selfDeclaredMadeForKids: false },
  };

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
  if (!uploadUrl) throw new Error("No upload URL returned from YouTube");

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

async function addToPlaylist(accessToken: string, videoId: string, playlistId: string): Promise<void> {
  const res = await fetch("https://www.googleapis.com/youtube/v3/playlistItems?part=snippet", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      snippet: {
        playlistId,
        resourceId: { kind: "youtube#video", videoId },
      },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    console.error(`Playlist add failed: ${err}`);
  } else {
    await res.text();
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const providedSecret = req.headers.get("x-internal-secret") ?? "";
  if (!serviceKey || providedSecret !== serviceKey) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    serviceKey
  );

  try {
    // Fetch queued items ready to publish (up to 3 per run to stay within edge fn limits)
    const now = new Date().toISOString();
    const { data: queue, error: qErr } = await supabase
      .from("youtube_publish_queue")
      .select("*")
      .eq("status", "queued")
      .lte("scheduled_at", now)
      .lt("retry_count", 3)
      .order("scheduled_at", { ascending: true })
      .limit(3);

    if (qErr) throw qErr;
    if (!queue || queue.length === 0) {
      return new Response(JSON.stringify({ message: "No queued videos", processed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const accessToken = await getAccessToken();
    const results: { id: string; status: string; videoId?: string; error?: string }[] = [];

    for (const item of queue) {
      // Mark as uploading
      await supabase
        .from("youtube_publish_queue")
        .update({ status: "uploading", updated_at: now })
        .eq("id", item.id);

      try {
        const { videoId } = await uploadVideoToYouTube(
          accessToken,
          item.video_url,
          item.title,
          item.description || "",
          item.tags || [],
          item.category_id || "22",
          item.privacy_status || "public"
        );

        // Add to playlist if specified
        if (item.playlist_key && PLAYLIST_MAP[item.playlist_key]) {
          const playlistId = Deno.env.get(PLAYLIST_MAP[item.playlist_key]);
          if (playlistId) {
            await addToPlaylist(accessToken, videoId, playlistId);
          }
        }

        // Mark as published
        await supabase
          .from("youtube_publish_queue")
          .update({
            status: "published",
            youtube_video_id: videoId,
            youtube_url: `https://www.youtube.com/watch?v=${videoId}`,
            published_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", item.id);

        // Audit log
        await supabase.from("audit_log").insert({
          actor_id: item.created_by || null,
          event_type: "youtube_auto_publish",
          metadata_json: {
            queue_id: item.id,
            video_id: videoId,
            title: item.title,
            playlist_key: item.playlist_key,
            source_type: item.source_type,
          },
        });

        results.push({ id: item.id, status: "published", videoId });
      } catch (uploadErr: unknown) {
        const errMsg = uploadErr instanceof Error ? uploadErr.message : "Unknown error";
        console.error(`Failed to upload ${item.id}:`, errMsg);

        await supabase
          .from("youtube_publish_queue")
          .update({
            status: item.retry_count >= 2 ? "failed" : "queued",
            error_message: errMsg,
            retry_count: (item.retry_count || 0) + 1,
            updated_at: new Date().toISOString(),
          })
          .eq("id", item.id);

        results.push({ id: item.id, status: "failed", error: errMsg });
      }
    }

    return new Response(
      JSON.stringify({ processed: results.length, results }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error: unknown) {
    console.error("Auto-publish error:", error);
    const errMsg = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errMsg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
