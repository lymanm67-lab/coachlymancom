import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

/** Exchanges the saved refresh token for a short lived access token. */
async function getAccessToken(): Promise<string> {
  const clientId = Deno.env.get("GOOGLE_CLIENT_ID");
  const clientSecret = Deno.env.get("GOOGLE_CLIENT_SECRET");
  const refreshToken = Deno.env.get("GOOGLE_REFRESH_TOKEN");
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error("YouTube is not connected yet. Save the Google client id, client secret and refresh token first.");
  }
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
        "YouTube connection expired. The saved Google refresh token was revoked. Reconnect the YouTube account and save a new GOOGLE_REFRESH_TOKEN.",
      );
    }
    throw new Error(`Could not refresh the YouTube token: ${err}`);
  }
  const data = await res.json();
  return data.access_token as string;
}

type Window = { start: string; end: string };

/**
 * Pulls thumbnail impressions and impression clicks for one video over one date window.
 * Falls back to views when the channel has no impression metrics available.
 */
async function pullWindow(token: string, videoId: string, win: Window) {
  const params = new URLSearchParams({
    ids: "channel==MINE",
    startDate: win.start,
    endDate: win.end,
    metrics: "impressions,impressionClickThroughRate,views",
    filters: `video==${videoId}`,
  });
  let res = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  let usedFallback = false;
  if (!res.ok) {
    // Some channels cannot query impression metrics. Retry with views only.
    const fallback = new URLSearchParams({
      ids: "channel==MINE",
      startDate: win.start,
      endDate: win.end,
      metrics: "views",
      filters: `video==${videoId}`,
    });
    const retry = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${fallback}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!retry.ok) {
      const body = await retry.text();
      throw new Error(`YouTube analytics request failed [${retry.status}]: ${body}`);
    }
    res = retry;
    usedFallback = true;
  }

  const json = await res.json();
  const row: number[] = json?.rows?.[0] ?? [];
  if (usedFallback) {
    const views = Number(row[0] ?? 0);
    return { impressions: 0, clicks: views, fallback: true };
  }
  const impressions = Number(row[0] ?? 0);
  const ctr = Number(row[1] ?? 0); // percentage
  const views = Number(row[2] ?? 0);
  const clicks = impressions > 0 && ctr > 0 ? Math.round((impressions * ctr) / 100) : views;
  return { impressions, clicks, fallback: false };
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);

    const body = await req.json().catch(() => ({}));
    const projectId = String(body.project_id ?? "");
    const testId = String(body.test_id ?? "");
    if (!projectId || !testId) return posJson({ error: "project_id and test_id are required" }, 400);
    if (!(await ownedProject(userId, projectId))) return posJson({ error: "Not your project" }, 403);

    const admin = adminClient();
    const { data: test, error } = await admin
      .from("pos_thumbnail_tests")
      .select("id, project_id, video_id, a_start, a_end, b_start, b_end")
      .eq("id", testId)
      .eq("project_id", projectId)
      .maybeSingle();
    if (error) throw error;
    if (!test) return posJson({ error: "Test not found" }, 404);
    if (!test.video_id) {
      return posJson({ error: "Add the YouTube video ID to this test first." }, 400);
    }
    if (!test.a_start || !test.a_end || !test.b_start || !test.b_end) {
      return posJson({ error: "Set the live date range for both variants first." }, 400);
    }

    const token = await getAccessToken();
    const a = await pullWindow(token, test.video_id, { start: test.a_start, end: test.a_end });
    const b = await pullWindow(token, test.video_id, { start: test.b_start, end: test.b_end });

    const ctrA = a.impressions > 0 ? a.clicks / a.impressions : 0;
    const ctrB = b.impressions > 0 ? b.clicks / b.impressions : 0;
    let winner: string | null = null;
    if (a.impressions > 0 && b.impressions > 0 && ctrA !== ctrB) winner = ctrA > ctrB ? "a" : "b";

    const { error: upErr } = await admin
      .from("pos_thumbnail_tests")
      .update({
        a_impressions: a.impressions,
        a_clicks: a.clicks,
        b_impressions: b.impressions,
        b_clicks: b.clicks,
        winner,
        last_synced_at: new Date().toISOString(),
      })
      .eq("id", testId);
    if (upErr) throw upErr;

    return posJson({
      a,
      b,
      winner,
      fallback: a.fallback || b.fallback,
      note: a.fallback || b.fallback
        ? "Impression metrics were not available for this channel, so views were logged as clicks."
        : null,
    });
  } catch (e) {
    return posJson({ error: e instanceof Error ? e.message : "Something went wrong" }, 500);
  }
});
