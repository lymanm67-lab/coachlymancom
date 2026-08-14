#!/usr/bin/env node
/**
 * PodcastOS external FFmpeg render worker.
 *
 * Polls the podcastos-render-worker edge function for queued render jobs,
 * cuts the edit decision list with FFmpeg, applies audio cleanup plus video
 * denoise / sharpening / upscaling, and uploads the finished file back to
 * private storage.
 *
 * Required env:
 *   SUPABASE_URL              https://<ref>.supabase.co
 *   POS_RENDER_WORKER_TOKEN   same secret stored in the backend
 * Optional env:
 *   WORKER_ID                 label shown on claimed jobs (default hostname)
 *   POLL_SECONDS              idle poll interval (default 15)
 *   WORK_DIR                  scratch directory (default os tmpdir)
 *
 * Run:  node render.mjs
 */

import { spawn } from "node:child_process";
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { tmpdir, hostname } from "node:os";
import path from "node:path";

const SUPABASE_URL = required("SUPABASE_URL").replace(/\/$/, "");
const TOKEN = required("POS_RENDER_WORKER_TOKEN");
const WORKER_ID = process.env.WORKER_ID || `worker-${hostname()}`;
const POLL_MS = Number(process.env.POLL_SECONDS || 15) * 1000;
const CONTROL = `${SUPABASE_URL}/functions/v1/podcastos-render-worker`;

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing required env var ${name}`);
    process.exit(1);
  }
  return value;
}

async function control(payload) {
  const res = await fetch(CONTROL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-worker-token": TOKEN },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) throw new Error(json.error || text || `control ${res.status}`);
  return json;
}

function run(args, onStderr) {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let tail = "";
    proc.stderr.on("data", (chunk) => {
      const line = chunk.toString();
      tail = (tail + line).slice(-4000);
      onStderr?.(line);
    });
    proc.on("error", reject);
    proc.on("close", (code) => (code === 0 ? resolve() : reject(new Error(tail.split("\n").slice(-6).join(" ").trim() || `ffmpeg exited ${code}`))));
  });
}

/** Removes filler-word ranges from the keep list. */
function subtractRanges(ranges, cuts) {
  if (!cuts?.length) return ranges;
  let out = ranges.map((r) => ({ ...r }));
  for (const cut of cuts) {
    const next = [];
    for (const r of out) {
      if (cut.end <= r.start || cut.start >= r.end) {
        next.push(r);
        continue;
      }
      if (cut.start > r.start) next.push({ start: r.start, end: Math.min(cut.start, r.end) });
      if (cut.end < r.end) next.push({ start: Math.max(cut.end, r.start), end: r.end });
    }
    out = next.filter((r) => r.end - r.start > 0.02);
  }
  return out;
}

const HEIGHTS = { "1080p": 1080, "1440p": 1440, "2160p": 2160 };

/** Builds the trim/concat filter graph plus the cleanup and picture chains. */
function buildFilters(ranges, options, withVideo) {
  const audioChain = [];
  if (options.denoise !== false) audioChain.push("afftdn=nr=12:nf=-25");
  if (options.polish !== false) {
    audioChain.push("highpass=f=80", "equalizer=f=3000:t=q:w=1.4:g=2", "acompressor=threshold=-18dB:ratio=3:attack=8:release=180", "loudnorm=I=-16:TP=-1.5:LRA=11");
  }

  const videoChain = [];
  if (withVideo) {
    if (options.video_denoise) videoChain.push("hqdn3d=1.5:1.5:6:6");
    const height = HEIGHTS[options.upscale];
    if (height) videoChain.push(`scale=-2:${height}:flags=lanczos`);
    if (options.sharpen) videoChain.push("unsharp=5:5:0.9:5:5:0.0");
    videoChain.push("format=yuv420p");
  }

  const parts = [];
  ranges.forEach((r, i) => {
    if (withVideo) parts.push(`[0:v]trim=start=${r.start}:end=${r.end},setpts=PTS-STARTPTS[v${i}]`);
    parts.push(`[0:a]atrim=start=${r.start}:end=${r.end},asetpts=PTS-STARTPTS[a${i}]`);
  });

  const labels = ranges.map((_, i) => (withVideo ? `[v${i}][a${i}]` : `[a${i}]`)).join("");
  if (withVideo) {
    parts.push(`${labels}concat=n=${ranges.length}:v=1:a=1[vcat][acat]`);
    parts.push(`[vcat]${videoChain.join(",") || "copy"}[vout]`);
  } else {
    parts.push(`${labels}concat=n=${ranges.length}:v=0:a=1[acat]`);
  }
  parts.push(`[acat]${audioChain.length ? audioChain.join(",") : "anull"}[aout]`);

  return { filter: parts.join(";"), maps: withVideo ? ["-map", "[vout]", "-map", "[aout]"] : ["-map", "[aout]"] };
}

function encodeArgs(format, withVideo, options) {
  if (!withVideo) {
    return format === "wav"
      ? ["-c:a", "pcm_s16le"]
      : ["-c:a", "libmp3lame", "-b:a", "192k"];
  }
  const crf = options.upscale && options.upscale !== "source" ? "18" : "20";
  return ["-c:v", "libx264", "-preset", "medium", "-crf", crf, "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart"];
}

async function upload(uploadInfo, filePath, contentType) {
  const size = (await stat(filePath)).size;
  const res = await fetch(uploadInfo.url, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(size),
      "x-upsert": "true",
      Authorization: `Bearer ${uploadInfo.token}`,
    },
    body: createReadStream(filePath),
    duplex: "half",
  });
  if (!res.ok) throw new Error(`Upload failed (${res.status}): ${await res.text()}`);
}

async function handle(claim) {
  const { job, source_url: sourceUrl, upload: uploadInfo } = claim;
  const options = job.options || {};
  const ranges = (job.edl || [])
    .map((r) => ({ start: Number(r.start), end: Number(r.end) }))
    .filter((r) => Number.isFinite(r.start) && Number.isFinite(r.end) && r.end > r.start);
  if (!ranges.length) throw new Error("Job has an empty edit decision list");
  const cuts = (options.filler_cuts || [])
    .map((r) => ({ start: Number(r.start), end: Number(r.end) }))
    .filter((r) => Number.isFinite(r.start) && Number.isFinite(r.end) && r.end > r.start);
  const kept = subtractRanges(ranges, cuts);
  if (!kept.length) throw new Error("Cleanup removed every range");

  const withVideo = job.export_type === "video";
  const dir = await mkdtemp(path.join(process.env.WORK_DIR || tmpdir(), "pos-"));
  const input = path.join(dir, "source");
  const output = path.join(dir, `output.${job.format}`);

  try {
    console.log(`[${job.id}] downloading source`);
    const src = await fetch(sourceUrl);
    if (!src.ok) throw new Error(`Source download failed (${src.status})`);
    await writeFile(input, Buffer.from(await src.arrayBuffer()));
    await control({ action: "progress", export_id: job.id, progress: 10 });

    const totalSeconds = kept.reduce((sum, r) => sum + (r.end - r.start), 0);
    const { filter, maps } = buildFilters(kept, options, withVideo);
    let lastReport = 0;

    console.log(`[${job.id}] rendering ${kept.length} ranges (${Math.round(totalSeconds)}s)`);
    await run(
      ["-y", "-i", input, "-filter_complex", filter, ...maps, ...encodeArgs(job.format, withVideo, options), output],
      (line) => {
        const m = /time=(\d+):(\d+):(\d+\.?\d*)/.exec(line);
        if (!m || !totalSeconds) return;
        const done = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
        const pct = 10 + Math.min(85, Math.round((done / totalSeconds) * 85));
        if (pct - lastReport >= 5) {
          lastReport = pct;
          control({ action: "progress", export_id: job.id, progress: pct }).catch(() => {});
        }
      },
    );

    const contentType = withVideo ? "video/mp4" : job.format === "wav" ? "audio/wav" : "audio/mpeg";
    console.log(`[${job.id}] uploading result`);
    await upload(uploadInfo, output, contentType);
    await control({ action: "complete", export_id: job.id, output_path: uploadInfo.path });
    console.log(`[${job.id}] complete -> ${uploadInfo.path}`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

let stopping = false;
process.on("SIGINT", () => (stopping = true));
process.on("SIGTERM", () => (stopping = true));

console.log(`PodcastOS render worker ${WORKER_ID} polling ${CONTROL}`);
while (!stopping) {
  try {
    const claim = await control({ action: "claim", worker_id: WORKER_ID });
    if (!claim.job) {
      await new Promise((r) => setTimeout(r, POLL_MS));
      continue;
    }
    try {
      await handle(claim);
    } catch (err) {
      console.error(`[${claim.job.id}] failed:`, err.message);
      await control({ action: "fail", export_id: claim.job.id, error: err.message }).catch(() => {});
    }
  } catch (err) {
    console.error("poll error:", err.message);
    await new Promise((r) => setTimeout(r, POLL_MS));
  }
}
console.log("worker stopped");
