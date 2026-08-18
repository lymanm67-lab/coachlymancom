import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { adminClient, ownedProject, posCors, posJson, requireUser } from "../_shared/posAuth.ts";

const BUCKET = "podcastos-media";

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

/** Pushes one stored image up as the live thumbnail for a video. */
async function setThumbnail(token: string, videoId: string, path: string) {
  const admin = adminClient();
  const { data, error } = await admin.storage.from(BUCKET).download(path);
  if (error || !data) throw new Error(`Could not read the thumbnail file: ${error?.message ?? "missing file"}`);
  const bytes = new Uint8Array(await data.arrayBuffer());
  const res = await fetch(
    `https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(videoId)}&uploadType=media`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "image/jpeg" },
      body: bytes,
    },
  );
  if (!res.ok) throw new Error(`YouTube rejected the thumbnail [${res.status}]: ${await res.text()}`);
}

type Win = { start: string; end: string };

/** Pulls thumbnail impressions and impression clicks for one video over one date window. */
async function pullWindow(token: string, videoId: string, win: Win) {
  const base = { ids: "channel==MINE", startDate: win.start, endDate: win.end, filters: `video==${videoId}` };
  const params = new URLSearchParams({ ...base, metrics: "impressions,impressionClickThroughRate,views" });
  let res = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  let usedFallback = false;
  if (!res.ok) {
    const fallback = new URLSearchParams({ ...base, metrics: "views" });
    const retry = await fetch(`https://youtubeanalytics.googleapis.com/v2/reports?${fallback}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!retry.ok) throw new Error(`YouTube analytics request failed [${retry.status}]: ${await retry.text()}`);
    res = retry;
    usedFallback = true;
  }
  const json = await res.json();
  const row: number[] = json?.rows?.[0] ?? [];
  if (usedFallback) return { impressions: 0, clicks: Number(row[0] ?? 0), fallback: true };
  const impressions = Number(row[0] ?? 0);
  const ctr = Number(row[1] ?? 0);
  const views = Number(row[2] ?? 0);
  const clicks = impressions > 0 && ctr > 0 ? Math.round((impressions * ctr) / 100) : views;
  return { impressions, clicks, fallback: false };
}

const day = (iso: string) => new Date(iso).toISOString().slice(0, 10);

type TestRow = {
  id: string;
  project_id: string;
  video_id: string | null;
  variant_a_path: string;
  variant_b_path: string;
  a_go_live_at: string | null;
  b_go_live_at: string | null;
  test_ends_at: string | null;
  auto_rollover: boolean | null;
  live_variant: string | null;
  schedule_status: string | null;
  winner: string | null;
  status: string;
  a_start: string | null;
  a_end: string | null;
  b_start: string | null;
  b_end: string | null;
};

/**
 * Walks one test forward: push A live, then B live, then close the window,
 * pull the numbers and roll the winning thumbnail back on when asked.
 */
async function runTest(test: TestRow, now: Date): Promise<string> {
  const admin = adminClient();
  const notes: string[] = [];
  if (!test.video_id) return "Waiting on a YouTube video ID.";

  const patch: Record<string, unknown> = {};
  const token = await getAccessToken();

  const aDue = test.a_go_live_at && new Date(test.a_go_live_at) <= now;
  const bDue = test.b_go_live_at && new Date(test.b_go_live_at) <= now;
  const endDue = test.test_ends_at && new Date(test.test_ends_at) <= now;

  // Variant A goes live first.
  if (aDue && !test.live_variant) {
    await setThumbnail(token, test.video_id, test.variant_a_path);
    patch.live_variant = "A";
    patch.a_started_at = new Date().toISOString();
    patch.a_start = day(test.a_go_live_at!);
    patch.schedule_status = "Variant A is live";
    notes.push("Variant A pushed live");
    test.live_variant = "A";
  }

  // Variant B replaces A once its slot opens.
  if (bDue && !endDue && test.live_variant !== "B") {
    await setThumbnail(token, test.video_id, test.variant_b_path);
    patch.live_variant = "B";
    patch.b_started_at = new Date().toISOString();
    patch.b_start = day(test.b_go_live_at!);
    if (test.a_go_live_at) patch.a_start = test.a_start ?? day(test.a_go_live_at);
    patch.a_end = day(test.b_go_live_at!);
    patch.a_ended_at = new Date().toISOString();
    patch.schedule_status = "Variant B is live";
    notes.push("Variant B pushed live");
    test.live_variant = "B";
  }

  // Window closed: read the numbers and roll over to the winner.
  if (endDue && test.status !== "complete") {
    const aStart = test.a_start ?? (test.a_go_live_at ? day(test.a_go_live_at) : null);
    const aEnd = test.a_end ?? (test.b_go_live_at ? day(test.b_go_live_at) : null);
    const bStart = test.b_start ?? (test.b_go_live_at ? day(test.b_go_live_at) : null);
    const bEnd = test.b_end ?? day(test.test_ends_at!);
    patch.b_end = bEnd;
    patch.b_ended_at = new Date().toISOString();

    let winner: string | null = test.winner;
    if (aStart && aEnd && bStart && bEnd) {
      const a = await pullWindow(token, test.video_id, { start: aStart, end: aEnd });
      const b = await pullWindow(token, test.video_id, { start: bStart, end: bEnd });
      patch.a_impressions = a.impressions;
      patch.a_clicks = a.clicks;
      patch.b_impressions = b.impressions;
      patch.b_clicks = b.clicks;
      patch.a_start = aStart;
      patch.a_end = aEnd;
      patch.b_start = bStart;
      patch.last_synced_at = new Date().toISOString();
      const ctrA = a.impressions > 0 ? a.clicks / a.impressions : a.clicks;
      const ctrB = b.impressions > 0 ? b.clicks / b.impressions : b.clicks;
      if (ctrA !== ctrB) winner = ctrA > ctrB ? "A" : "B";
      patch.winner = winner;
      notes.push("Numbers pulled from YouTube");
    }

    if (test.auto_rollover !== false && winner) {
      const path = winner === "A" ? test.variant_a_path : test.variant_b_path;
      if (test.live_variant !== winner) {
        await setThumbnail(token, test.video_id, path);
        patch.live_variant = winner;
      }
      patch.rollover_applied_at = new Date().toISOString();
      patch.schedule_status = `Rolled over to variant ${winner}`;
      notes.push(`Rolled over to variant ${winner}`);
    } else if (!winner) {
      patch.schedule_status = "Test ended, no clear winner yet";
    } else {
      patch.schedule_status = `Test ended, variant ${winner} won (manual rollover)`;
    }
    patch.status = "complete";
  }

  if (Object.keys(patch).length === 0) return "Nothing due yet.";
  const { error } = await admin.from("pos_thumbnail_tests").update(patch).eq("id", test.id);
  if (error) throw error;
  return notes.join(". ") || "Schedule updated.";
}

const SELECT =
  "id, project_id, video_id, variant_a_path, variant_b_path, a_go_live_at, b_go_live_at, test_ends_at, auto_rollover, live_variant, schedule_status, winner, status, a_start, a_end, b_start, b_end";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: posCors });

  try {
    const body = await req.json().catch(() => ({}));
    const admin = adminClient();
    const now = new Date();
    const cronToken = Deno.env.get("BROADCAST_CRON_TOKEN");
    const headerToken = req.headers.get("x-cron-token");
    const isCron = Boolean(cronToken && headerToken && headerToken === cronToken);

    // Cron sweep: walk every test that has something due.
    if (isCron || body.mode === "sweep") {
      if (!isCron) return posJson({ error: "Not allowed" }, 403);
      const { data, error } = await admin
        .from("pos_thumbnail_tests")
        .select(SELECT)
        .neq("status", "complete")
        .limit(50);
      if (error) throw error;
      const results: Array<{ id: string; result: string }> = [];
      for (const t of (data ?? []) as TestRow[]) {
        try {
          results.push({ id: t.id, result: await runTest(t, now) });
        } catch (e) {
          const message = e instanceof Error ? e.message : "Something went wrong";
          await admin
            .from("pos_thumbnail_tests")
            .update({ schedule_status: `Error: ${message}`.slice(0, 300) })
            .eq("id", t.id);
          results.push({ id: t.id, result: `Error: ${message}` });
        }
      }
      return posJson({ processed: results.length, results });
    }

    // Manual run from the studio for one test.
    const userId = await requireUser(req);
    if (!userId) return posJson({ error: "Not signed in" }, 401);
    const projectId = String(body.project_id ?? "");
    const testId = String(body.test_id ?? "");
    if (!projectId || !testId) return posJson({ error: "project_id and test_id are required" }, 400);
    if (!(await ownedProject(userId, projectId))) return posJson({ error: "Not your project" }, 403);

    const { data: test, error } = await admin
      .from("pos_thumbnail_tests")
      .select(SELECT)
      .eq("id", testId)
      .eq("project_id", projectId)
      .maybeSingle();
    if (error) throw error;
    if (!test) return posJson({ error: "Test not found" }, 404);

    const result = await runTest(test as TestRow, now);
    return posJson({ result });
  } catch (e) {
    return posJson({ error: e instanceof Error ? e.message : "Something went wrong" }, 500);
  }
});
