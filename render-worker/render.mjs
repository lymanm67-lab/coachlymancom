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
 *   POLL_SECONDS              first idle check interval (default 15)
 *   MAX_IDLE_SECONDS          longest wait between checks when nothing is queued (default 120)
 *   WORK_DIR                  scratch directory (default os tmpdir)
 *
 * Run:  node render.mjs
 */

import { spawn } from "node:child_process";
import { mkdtemp, rm, stat, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createReadStream } from "node:fs";
import { tmpdir, hostname } from "node:os";
import path from "node:path";

const SUPABASE_URL = required("SUPABASE_URL").replace(/\/$/, "");
const TOKEN = required("POS_RENDER_WORKER_TOKEN");
const WORKER_ID = process.env.WORKER_ID || `worker-${hostname()}`;
const POLL_MS = Number(process.env.POLL_SECONDS || 15) * 1000;
// While the queue stays empty each wait doubles from POLL_MS up to this cap; any job resets it.
const MAX_IDLE_MS = Math.max(POLL_MS, Number(process.env.MAX_IDLE_SECONDS || 120) * 1000);
// Bumped whenever the show flow assembly changes so the app can warn about stale workers.
const WORKER_VERSION = "2026-12-02.combined-poll";
const WORKER_FEATURES = ["cold_open", "intro_trim", "music_blend", "loudness", "opening_voiceover", "fixed_opening_gaps", "title_card", "clip_captions", "youtube_import", "voice_track"];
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

function cleanError(tail, code) {
  const lines = String(tail || "")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l.length < 400 && !/^\[0:[av]\]|atrim=start=/.test(l));
  return lines.slice(-6).join(" ").trim() || `ffmpeg exited ${code}`;
}

function run(args, onStderr) {
  return new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let tail = "";
    proc.stderr.on("data", (chunk) => {
      const line = chunk.toString();
      tail = (tail + line).slice(-8000);
      onStderr?.(line);
    });
    proc.on("error", reject);
    proc.on("close", (code) => (code === 0 ? resolve() : reject(new Error(cleanError(tail, code)))));
  });
}

/** Runs ffmpeg with the filter graph written to a file (avoids arg length limits). */
async function runWithGraph(dir, label, filter, args, onStderr) {
  const scriptPath = path.join(dir, `${label}.filter`);
  await writeFile(scriptPath, filter);
  const idx = args.indexOf("__GRAPH__");
  const final = args.slice();
  final.splice(idx, 1, "-filter_complex_script", scriptPath);
  return run(final, onStderr);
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


const TARGET_FPS = 30;
const TARGET_AR = 48000;

/** Escapes text for FFmpeg drawtext. */
function esc(text) {
  return String(text ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\u2019")
    .replace(/%/g, "\\%");
}

/** Converts #RRGGBB to FFmpeg 0xRRGGBB, falling back to white. */
function hexColor(value, fallback = "0xFFFFFF") {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(value ?? ""));
  return m ? `0x${m[1].toUpperCase()}` : fallback;
}

/**
 * Builds drawbox/drawtext filters for the host / guest lower thirds.
 * Each card uses the design template the user picked in the studio and
 * animates in with their chosen transition.
 */
function lowerThirdFilters(cards, height) {
  const base = Math.max(24, Math.round(height / 30));
  return (cards || [])
    .filter((c) => c && c.name)
    .flatMap((c) => {
      const start = Math.max(0, Number(c.start) || 0);
      const dur = Math.max(1, Number(c.duration) || 6);
      const end = start + dur;
      const enable = `between(t,${start},${end})`;
      const fade = `if(lt(t-${start},0.4),(t-${start})/0.4,if(gt(${end}-t,0.4),1,(${end}-t)/0.4))`;
      const alpha = c.transition === "cut" ? "1" : fade;
      const template = c.template || "bar";
      const accent = hexColor(c.accent, c.role === "guest" ? "0x14B8A6" : "0xF5B301");
      const left = base * 2;
      const slide =
        c.transition === "slide"
          ? `if(lt(t-${start},0.4),-w*(1-(t-${start})/0.4)+${left},${left})`
          : `${left}`;
      const nameSize = template === "spotlight" ? Math.round(base * 1.15) : base;
      const subSize = Math.round(base * 0.6);
      const nameY = Math.round(base * 4.2);
      const subY = Math.round(base * 2.4);
      const pad = Math.round(base / 2);
      const out = [];

      // Background plates per template.
      if (template === "bar") {
        out.push(
          `drawbox=x=0:y=h-${nameY + pad}:w=iw:h=${nameY - subY + subSize + pad * 2}:color=black@0.82:t=fill:enable='${enable}'`,
          `drawbox=x=${Math.round(left - pad * 1.6)}:y=h-${nameY + pad}:w=${Math.max(4, Math.round(base / 6))}:h=${nameY - subY + subSize + pad * 2}:color=${accent}@1:t=fill:enable='${enable}'`,
        );
      } else if (template === "spotlight") {
        out.push(
          `drawbox=x=0:y=h-${Math.round(base * 6)}:w=iw:h=${Math.round(base * 6)}:color=black@0.5:t=fill:enable='${enable}'`,
        );
      }

      const shadow = template === "minimal" || template === "spotlight" ? ":shadowcolor=black@0.9:shadowx=2:shadowy=2" : "";
      const nameBox =
        template === "glass"
          ? `:box=1:boxcolor=white@0.16:boxborderw=${pad}`
          : template === "block"
            ? `:box=1:boxcolor=${accent}@1:boxborderw=${pad}`
            : "";
      const subBox =
        template === "glass"
          ? `:box=1:boxcolor=white@0.16:boxborderw=${pad}`
          : template === "block"
            ? `:box=1:boxcolor=black@0.88:boxborderw=${Math.round(pad * 0.8)}`
            : "";
      const nameColor = template === "block" ? "0x0B1118" : template === "spotlight" ? accent : "white";
      const subColor = template === "glass" ? accent : "white";

      out.push(
        `drawtext=text='${esc(c.name)}':fontsize=${nameSize}:fontcolor=${nameColor}:x='${slide}':y=h-${nameY}${nameBox}${shadow}:enable='${enable}':alpha='${alpha}'`,
      );
      if (c.subtitle) {
        out.push(
          `drawtext=text='${esc(c.subtitle)}':fontsize=${subSize}:fontcolor=${subColor}:x='${slide}':y=h-${subY}${subBox}${shadow}:enable='${enable}':alpha='${alpha}'`,
        );
      }
      if (template === "minimal") {
        out.push(
          `drawbox=x=${left}:y=h-${subY + Math.round(base * 0.7)}:w=${Math.round(base * 1.6)}:h=${Math.max(2, Math.round(base / 12))}:color=${accent}@1:t=fill:enable='${enable}'`,
        );
      }
      if (template === "glass") {
        out.push(
          `drawbox=x=${left - pad}:y=h-${subY - subSize - pad}:w=${Math.round(base * 9)}:h=${Math.max(2, Math.round(base / 10))}:color=${accent}@1:t=fill:enable='${enable}'`,
        );
      }
      return out;
    });
}


/** Downloads a signed asset URL to disk. */
async function download(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Asset download failed (${res.status})`);
  await writeFile(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

/** Normalizes any clip to the target size, fps, and audio rate so clips can be joined. */
async function normalize(input, output, withVideo, width, height) {
  if (!withVideo) {
    await run(["-y", "-i", input, "-vn", "-ac", "2", "-ar", String(TARGET_AR), "-c:a", "pcm_s16le", output]);
    return output;
  }
  await run([
    "-y",
    "-f", "lavfi", "-i", `color=c=black:s=${width}x${height}:r=${TARGET_FPS}`,
    "-i", input,
    "-filter_complex",
    `[1:v]scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:-1:-1:color=black,fps=${TARGET_FPS},setsar=1,format=yuv420p[vin];[0:v][vin]overlay=shortest=1[vout];[1:a]aformat=sample_rates=${TARGET_AR}:channel_layouts=stereo[aout]`,
    "-map", "[vout]", "-map", "[aout]", "-shortest",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "192k",
    output,
  ]).catch(async () => {
    // Audio-only asset: pair it with a black background of the same length.
    await run([
      "-y",
      "-f", "lavfi", "-i", `color=c=black:s=${width}x${height}:r=${TARGET_FPS}`,
      "-i", input,
      "-map", "0:v", "-map", "1:a", "-shortest",
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
      "-c:a", "aac", "-b:a", "192k", "-ar", String(TARGET_AR), "-ac", "2",
      output,
    ]);
  });
  return output;
}

/** Creates exact silence, with a black video track when the output is video. */
async function makeSilence(output, seconds, withVideo, width, height) {
  const duration = Math.max(0, Number(seconds) || 0);
  if (duration < 0.01) return null;
  const args = withVideo
    ? [
        "-y", "-f", "lavfi", "-i", `color=c=black:s=${width}x${height}:r=${TARGET_FPS}:d=${duration}`,
        "-f", "lavfi", "-i", `anullsrc=r=${TARGET_AR}:cl=stereo:d=${duration}`,
        "-shortest", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-c:a", "aac", "-b:a", "192k", output,
      ]
    : ["-y", "-f", "lavfi", "-i", `anullsrc=r=${TARGET_AR}:cl=stereo:d=${duration}`, "-c:a", "pcm_s16le", output];
  await run(args);
  return output;
}

async function probeDuration(file) {
  return new Promise((resolve) => {
    const proc = spawn("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
    let out = "";
    proc.stdout.on("data", (c) => (out += c.toString()));
    proc.on("close", () => resolve(Number(out.trim()) || 0));
    proc.on("error", () => resolve(0));
  });
}

/** Reads the loudness target for this job, defaulting to the podcast standard. */
function loudnessTarget(options) {
  const t = Number(options?.show_flow?.loudness_target_lufs);
  return Number.isFinite(t) && t <= -8 && t >= -30 ? t : -16;
}

/** First loudnorm pass: measures a file so the second pass can hit the target exactly. */
async function measureLoudness(file) {
  return new Promise((resolve) => {
    const proc = spawn("ffmpeg", ["-hide_banner", "-i", file, "-af", "loudnorm=print_format=json", "-f", "null", "-"]);
    let err = "";
    proc.stderr.on("data", (c) => (err += c.toString()));
    proc.on("close", () => {
      const start = err.lastIndexOf("{");
      const end = err.lastIndexOf("}");
      if (start === -1 || end <= start) return resolve(null);
      try {
        const m = JSON.parse(err.slice(start, end + 1));
        const nums = {
          i: Number(m.input_i),
          tp: Number(m.input_tp),
          lra: Number(m.input_lra),
          thresh: Number(m.input_thresh),
          offset: Number(m.target_offset),
        };
        resolve(Object.values(nums).every((n) => Number.isFinite(n)) ? nums : null);
      } catch {
        resolve(null);
      }
    });
    proc.on("error", () => resolve(null));
  });
}

/**
 * Two pass loudness normalization: measure, then apply the measured values so every episode
 * and every music bed lands on the same perceived level instead of drifting per recording.
 */
async function normalizeLoudness(input, output, targetLufs, withVideo, label) {
  const m = await measureLoudness(input);
  if (!m) {
    console.log(`loudness measure failed for ${label}, leaving levels as recorded`);
    return input;
  }
  const filter =
    `loudnorm=I=${targetLufs}:TP=-1.5:LRA=11:measured_I=${m.i}:measured_TP=${m.tp}` +
    `:measured_LRA=${m.lra}:measured_thresh=${m.thresh}:offset=${m.offset}:linear=true`;
  const audioCodec = output.endsWith(".mp3") ? ["-c:a", "libmp3lame", "-b:a", "192k"] : ["-c:a", "pcm_s16le"];
  const args = withVideo
    ? ["-y", "-i", input, "-af", filter, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", output]
    : ["-y", "-i", input, "-af", filter, ...audioCodec, output];
  try {
    await run(args);
    console.log(`loudness ${label}: ${m.i.toFixed(1)} -> ${targetLufs} LUFS`);
    return output;
  } catch (err) {
    console.log(`loudness normalize failed for ${label}: ${err.message}`);
    return input;
  }
}

/** Adds a gentle fade in and out to a music clip so it never starts or stops abruptly. */
async function fadeMusic(input, output, withVideo, fadeSeconds) {
  const dur = await probeDuration(input);
  if (!dur) return input;
  const d = Math.max(0.2, Math.min(fadeSeconds, dur / 2));
  const audio = `afade=t=in:st=0:d=${d.toFixed(2)},afade=t=out:st=${Math.max(0, dur - d).toFixed(2)}:d=${d.toFixed(2)}`;
  const args = withVideo
    ? ["-y", "-i", input, "-af", audio, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", output]
    : ["-y", "-i", input, "-af", audio, "-c:a", "pcm_s16le", output];
  try {
    await run(args);
    return output;
  } catch {
    return input;
  }
}

/**
 * Mixes intro and outro music as a bed that overlaps the episode: the music holds full volume,
 * ducks under the first and last words, then fades away. Audio-only masters.
 */
async function blendMusicBed(body, intro, outro, output, dir, opts) {
  const bodyDur = await probeDuration(body);
  if (!bodyDur) return body;
  const introDur = intro ? await probeDuration(intro) : 0;
  const outroDur = outro ? await probeDuration(outro) : 0;
  const introOverlap = intro ? Math.min(opts.introOverlap, Math.max(0, introDur - 0.5), bodyDur / 3) : 0;
  const outroOverlap = outro ? Math.min(opts.outroOverlap, Math.max(0, outroDur - 0.5), bodyDur / 3) : 0;
  const bodyStart = Math.max(0, introDur - introOverlap);
  const outroStart = Math.max(0, bodyStart + bodyDur - outroOverlap);
  const duck = Math.max(0.02, Math.pow(10, Number(opts.duckDb || -14) / 20));

  const inputs = [];
  const filters = [];
  const labels = [];
  const add = (file) => {
    inputs.push("-i", file);
    return inputs.length / 2 - 1;
  };

  if (intro) {
    const idx = add(intro);
    const start = Math.max(0, introDur - introOverlap);
    const ramp = Math.max(0.3, introOverlap);
    // Hold the bed, then slide down to the duck level while the host starts talking.
    const vol = `volume='if(lt(t,${start.toFixed(2)}),1,max(${duck.toFixed(3)},1-(1-${duck.toFixed(3)})*(t-${start.toFixed(2)})/${ramp.toFixed(2)}))':eval=frame`;
    filters.push(`[${idx}:a]${vol},aformat=sample_rates=${TARGET_AR}:channel_layouts=stereo[m0]`);
    labels.push("[m0]");
  }

  const bodyIdx = add(body);
  filters.push(
    `[${bodyIdx}:a]adelay=${Math.round(bodyStart * 1000)}|${Math.round(bodyStart * 1000)},aformat=sample_rates=${TARGET_AR}:channel_layouts=stereo[b0]`,
  );
  labels.push("[b0]");

  if (outro) {
    const idx = add(outro);
    const ramp = Math.max(0.3, outroOverlap);
    // Come in quietly under the closing words, then rise to full once speech ends.
    const vol = `volume='min(1,${duck.toFixed(3)}+(1-${duck.toFixed(3)})*t/${ramp.toFixed(2)})':eval=frame`;
    filters.push(
      `[${idx}:a]${vol},adelay=${Math.round(outroStart * 1000)}|${Math.round(outroStart * 1000)},aformat=sample_rates=${TARGET_AR}:channel_layouts=stereo[m1]`,
    );
    labels.push("[m1]");
  }

  filters.push(`${labels.join("")}amix=inputs=${labels.length}:duration=longest:normalize=0[mix]`);
  const out = output || path.join(dir, "blended.wav");
  try {
    await run([
      "-y",
      ...inputs,
      "-filter_complex",
      filters.join(";"),
      "-map",
      "[mix]",
      "-c:a",
      "pcm_s16le",
      out,
    ]);
    return out;
  } catch (err) {
    console.log(`music blend failed, falling back to sequential audio: ${err.message}`);
    return body;
  }
}


/** Joins normalized clips with either hard cuts or crossfades. */
async function joinClips(clips, output, style, seconds, withVideo, dir) {
  if (clips.length === 1) return clips[0];
  const xfade = style !== "cut" && seconds > 0.05;

  if (!xfade) {
    const listFile = path.join(dir, "concat.txt");
    await writeFile(listFile, clips.map((c) => `file '${c.replace(/'/g, "'\\''")}'`).join("\n"));
    const args = ["-y", "-f", "concat", "-safe", "0", "-i", listFile];
    args.push(...(withVideo
      ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "192k"]
      : ["-c:a", "pcm_s16le"]));
    await run([...args, output]);
    return output;
  }

  let current = clips[0];
  for (let i = 1; i < clips.length; i += 1) {
    const next = clips[i];
    const step = path.join(dir, `join-${i}.${withVideo ? "mp4" : "wav"}`);
    const d = Math.min(seconds, Math.max(0.1, (await probeDuration(current)) / 2));
    const offset = Math.max(0, (await probeDuration(current)) - d);
    const filter = withVideo
      ? `[0:v][1:v]xfade=transition=${style === "wipe" ? "wipeleft" : "fade"}:duration=${d}:offset=${offset}[v];[0:a][1:a]acrossfade=d=${d}[a]`
      : `[0:a][1:a]acrossfade=d=${d}[a]`;
    const maps = withVideo ? ["-map", "[v]", "-map", "[a]"] : ["-map", "[a]"];
    const enc = withVideo
      ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "192k"]
      : ["-c:a", "pcm_s16le"];
    await run(["-y", "-i", current, "-i", next, "-filter_complex", filter, ...maps, ...enc, step]);
    current = step;
  }
  return current;
}

/** Splits the finished body at each ad break offset. */
async function splitBody(body, cuts, dir, ext) {
  if (!cuts.length) return [body];
  const total = await probeDuration(body);
  const points = [0, ...cuts.filter((c) => c > 0.5 && c < total - 0.5).sort((a, b) => a - b), total];
  const parts = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const out = path.join(dir, `body-${i}.${ext}`);
    await run(["-y", "-i", body, "-ss", String(points[i]), "-to", String(points[i + 1]), "-c", "copy", out]).catch(
      async () => {
        await run(["-y", "-i", body, "-ss", String(points[i]), "-to", String(points[i + 1]), out]);
      },
    );
    parts.push(out);
  }
  return parts;
}


const ASPECTS = {
  "9:16": { w: 1080, h: 1920 },
  "1:1": { w: 1080, h: 1080 },
  "4:5": { w: 1080, h: 1350 },
  "16:9": { w: 1920, h: 1080 },
};

/** Escapes a caption line for the ASS subtitle format. */
function assText(text) {
  return String(text || "").replace(/[\r\n]+/g, " ").replace(/\{/g, "(").replace(/\}/g, ")").trim();
}

function assTime(seconds) {
  const s = Math.max(0, seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = (s % 60).toFixed(2).padStart(5, "0");
  return `${h}:${String(m).padStart(2, "0")}:${sec}`;
}

/** Builds the caption track (styled presets with word highlight) plus an optional top hook banner. */
function buildAss(captions, width, height, style = "classic", hook = null, clipSeconds = 0) {
  const pop = style === "bold_pop";
  const dynamic = pop || style === "clean_white";
  const fontSize = Math.round(height * (dynamic ? 0.075 : 0.055));
  const margin = Math.round(height * (dynamic ? 0.22 : 0.12));
  // ASS colours are &HAABBGGRR. Gold = #F5B700, white secondary for karaoke fill.
  const primary = pop ? "&H0000B7F5" : "&H00FFFFFF";
  const secondary = "&H00FFFFFF";
  const hookSize = Math.round(height * 0.045);
  const head = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${width}`,
    `PlayResY: ${height}`,
    "WrapStyle: 0",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV",
    `Style: Pos,DejaVu Sans,${fontSize},${primary},${secondary},&H00000000,&H80000000,-1,1,${dynamic ? 6 : 4},${dynamic ? 2 : 1},2,60,60,${margin}`,
    `Style: Hook,DejaVu Sans,${hookSize},&H00FFFFFF,&H00FFFFFF,&H00261A0F,&H00261A0F,-1,3,18,0,8,70,70,${Math.round(height * 0.07)}`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Text",
  ];
  const lines = captions
    .filter((c) => Number.isFinite(Number(c.start)) && Number(c.end) > Number(c.start) && assText(c.text))
    .map((c) => {
      let text = assText(c.text);
      if (dynamic) {
        text = text.toUpperCase();
        if (pop) {
          // Karaoke: each word turns gold as it is spoken.
          const words = text.split(/\s+/);
          const cs = Math.max(1, Math.round(((Number(c.end) - Number(c.start)) * 100) / words.length));
          text = words.map((w) => `{\\k${cs}}${w}`).join(" ");
        }
      }
      return `Dialogue: 0,${assTime(Number(c.start))},${assTime(Number(c.end))},Pos,${text}`;
    });
  if (hook && assText(hook) && clipSeconds > 0) {
    lines.push(`Dialogue: 1,${assTime(0)},${assTime(clipSeconds)},Hook,${assText(hook).toUpperCase()}`);
  }
  return [...head, ...lines].join("\n");
}

const HEIGHTS = { "1080p": 1080, "1440p": 1440, "2160p": 2160 };

/** Builds the trim/concat filter graph plus the cleanup and picture chains. */
function buildFilters(ranges, options, withVideo, social) {
  const audioChain = [];
  if (options.denoise !== false) audioChain.push("afftdn=nr=12:nf=-25");
  if (options.polish !== false) {
    const target = loudnessTarget(options);
    audioChain.push("highpass=f=80", "equalizer=f=3000:t=q:w=1.4:g=2", "acompressor=threshold=-18dB:ratio=3:attack=8:release=180", `loudnorm=I=${target}:TP=-1.5:LRA=11`);
  }

  const videoChain = [];
  let layoutPrefix = null;
  if (withVideo && social) {
    const frame = ASPECTS[options.aspect] || ASPECTS["9:16"];
    const layout = String(options.clip_layout || "solo");
    const tallFrame = frame.h > frame.w;
    const halfH = Math.floor(frame.h / 4) * 2;
    if (layout === "stacked" && tallFrame) {
      // Two-speaker interviews: top half of the source fills the upper frame, bottom half the lower.
      layoutPrefix = [
        `[vcat]split=2[vst][vsb]`,
        `[vst]crop=iw:ih/2:0:0,scale=${frame.w}:${halfH}:force_original_aspect_ratio=increase,crop=${frame.w}:${halfH}[vtop]`,
        `[vsb]crop=iw:ih/2:0:ih/2,scale=${frame.w}:${halfH}:force_original_aspect_ratio=increase,crop=${frame.w}:${halfH}[vbot]`,
        `[vtop][vbot]vstack=inputs=2[vlay]`,
      ];
    } else if (layout === "blurred" && tallFrame) {
      // Keep the whole frame visible over a blurred, enlarged copy of itself.
      layoutPrefix = [
        `[vcat]split=2[vbg][vfg]`,
        `[vbg]scale=${frame.w}:${frame.h}:force_original_aspect_ratio=increase,crop=${frame.w}:${frame.h},boxblur=24:3[vbgb]`,
        `[vfg]scale=${frame.w}:${frame.h}:force_original_aspect_ratio=decrease[vfgs]`,
        `[vbgb][vfgs]overlay=(W-w)/2:(H-h)/2[vlay]`,
      ];
    }
    if (options.video_denoise !== false) videoChain.push("hqdn3d=1.5:1.5:6:6");
    if (!layoutPrefix) {
      // Solo: fill the frame from a center crop so no source ratio gets letterbox bars.
      videoChain.push(
        `scale=${frame.w}:${frame.h}:force_original_aspect_ratio=increase`,
        `crop=${frame.w}:${frame.h}`,
      );
    }
    videoChain.push(
      "unsharp=5:5:0.8:5:5:0.0",
      "format=yuv420p",
    );
    if (social.subtitlePath) videoChain.push(`subtitles='${social.subtitlePath.replace(/'/g, "\\'")}'`);
  } else if (withVideo) {
    if (options.video_denoise) videoChain.push("hqdn3d=1.5:1.5:6:6");
    const height = HEIGHTS[options.upscale];
    if (height) videoChain.push(`scale=-2:${height}:flags=lanczos`);
    if (options.sharpen) videoChain.push("unsharp=5:5:0.9:5:5:0.0");
    const cards = lowerThirdFilters(options.show_flow?.lower_thirds, HEIGHTS[options.upscale] || 1080);
    videoChain.push(...cards);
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
    if (layoutPrefix) {
      parts.push(...layoutPrefix);
      parts.push(`[vlay]${videoChain.join(",") || "copy"}[vout]`);
    } else {
      parts.push(`[vcat]${videoChain.join(",") || "copy"}[vout]`);
    }
  } else {
    parts.push(`${labels}concat=n=${ranges.length}:v=0:a=1[acat]`);
  }
  parts.push(`[acat]${audioChain.length ? audioChain.join(",") : "anull"}[aout]`);

  return {
    filter: parts.join(";"),
    maps: withVideo ? ["-map", "[vout]", "-map", "[aout]"] : ["-map", "[aout]"],
    audioChain,
    videoChain,
  };
}

/** Trim/concat graph only (no cleanup chains) for one batch of ranges. */
function trimGraph(ranges, withVideo) {
  const parts = [];
  ranges.forEach((r, i) => {
    if (withVideo) parts.push(`[0:v]trim=start=${r.start}:end=${r.end},setpts=PTS-STARTPTS[v${i}]`);
    parts.push(`[0:a]atrim=start=${r.start}:end=${r.end},asetpts=PTS-STARTPTS[a${i}]`);
  });
  const labels = ranges.map((_, i) => (withVideo ? `[v${i}][a${i}]` : `[a${i}]`)).join("");
  parts.push(`${labels}concat=n=${ranges.length}:v=${withVideo ? 1 : 0}:a=1${withVideo ? "[vout][aout]" : "[aout]"}`);
  return {
    filter: parts.join(";"),
    maps: withVideo ? ["-map", "[vout]", "-map", "[aout]"] : ["-map", "[aout]"],
  };
}

const BATCH_SIZE = 20;

/**
 * Cuts the edit decision list. Long lists are cut in batches of BATCH_SIZE and
 * joined with the concat demuxer, because one giant filter graph (hundreds of
 * trim streams) exhausts FFmpeg's memory and fails.
 */
async function cutRanges(input, kept, options, withVideo, social, dir, output, onProgress) {
  const single = buildFilters(kept, options, withVideo, social);
  if (kept.length <= BATCH_SIZE) {
    await runWithGraph(
      dir,
      "cut",
      single.filter,
      ["-y", "-i", input, "__GRAPH__", ...single.maps, ...encodeArgs(options.format, withVideo, options), output],
      onProgress,
    );
    return output;
  }

  const batches = [];
  for (let i = 0; i < kept.length; i += BATCH_SIZE) batches.push(kept.slice(i, i + BATCH_SIZE));
  const ext = withVideo ? "mp4" : "wav";
  const parts = [];

  for (let b = 0; b < batches.length; b += 1) {
    const partPath = path.join(dir, `cut-${b}.${ext}`);
    const graph = trimGraph(batches[b], withVideo);
    const enc = withVideo
      ? ["-r", String(TARGET_FPS), "-ar", String(TARGET_AR), "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k"]
      : ["-ar", String(TARGET_AR), "-c:a", "pcm_s16le"];
    await runWithGraph(dir, `cut-${b}`, graph.filter, ["-y", "-i", input, "__GRAPH__", ...graph.maps, ...enc, partPath]);
    parts.push(partPath);
    onProgress?.(`batch ${b + 1}/${batches.length}`, (b + 1) / batches.length);
  }

  const listFile = path.join(dir, "cut-list.txt");
  await writeFile(listFile, parts.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join("\n"));
  const joined = path.join(dir, `cut-joined.${ext}`);
  await run(["-y", "-f", "concat", "-safe", "0", "-i", listFile, "-c", "copy", joined]).catch(async () => {
    await run(["-y", "-f", "concat", "-safe", "0", "-i", listFile, ...(withVideo
      ? ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "aac", "-b:a", "192k"]
      : ["-c:a", "pcm_s16le"]), joined]);
  });

  // Apply the cleanup / picture chains once on the joined file.
  const chainParts = [];
  if (withVideo) chainParts.push(`[0:v]${single.videoChain.join(",") || "copy"}[vout]`);
  chainParts.push(`[0:a]${single.audioChain.length ? single.audioChain.join(",") : "anull"}[aout]`);
  await runWithGraph(
    dir,
    "polish",
    chainParts.join(";"),
    ["-y", "-i", joined, "__GRAPH__", ...single.maps, ...encodeArgs(options.format, withVideo, options), output],
  );
  return output;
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
  const { job, source_url: sourceUrl, upload: uploadInfo, asset_urls: assetUrls = {}, source_part_urls: sourcePartUrls = [] } = claim;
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

  const isSocial = job.export_type === "social_clip";
  const withVideo = job.export_type === "video" || isSocial;
  const dir = await mkdtemp(path.join(process.env.WORK_DIR || tmpdir(), "pos-"));
  const input = path.join(dir, "source");
  const output = path.join(dir, `output.${job.format}`);

  try {
    console.log(`[${job.id}] downloading source`);
    // Stream to disk; recordings over 5 GB arrive as pieces joined in order.
    for (const [i, url] of [sourceUrl, ...sourcePartUrls].entries()) {
      const src = await fetch(url);
      if (!src.ok || !src.body) throw new Error(`Source download failed (${src.status})`);
      await pipeline(Readable.fromWeb(src.body), createWriteStream(input, { flags: i === 0 ? "w" : "a" }));
    }
    await control({ action: "progress", export_id: job.id, progress: 10 });

    const totalSeconds = kept.reduce((sum, r) => sum + (r.end - r.start), 0);
    let social = null;
    if (isSocial) {
      social = { subtitlePath: null };
      const captions = options.burn_captions === false ? [] : options.captions || [];
      if (captions.length || options.hook_banner) {
        const frame = ASPECTS[options.aspect] || ASPECTS["9:16"];
        const assPath = path.join(dir, "captions.ass");
        await writeFile(assPath, buildAss(captions, frame.w, frame.h, options.caption_style, options.hook_banner, totalSeconds));
        social.subtitlePath = assPath;
      }
    }
    let lastReport = 0;
    const cutOptions = { ...options, format: job.format };

    console.log(`[${job.id}] rendering ${kept.length} ranges (${Math.round(totalSeconds)}s)`);
    await cutRanges(input, kept, cutOptions, withVideo, social, dir, output, (arg, ratio) => {
      if (typeof ratio === "number") {
        const pct = 10 + Math.round(Math.min(1, ratio || 0) * 80);
        console.log(`[${job.id}] cut ${arg}`);
        control({ action: "progress", export_id: job.id, progress: pct }).catch(() => {});
        return;
      }
      const m = /time=(\d+):(\d+):(\d+\.?\d*)/.exec(arg);
      if (!m || !totalSeconds) return;
      const done = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
      const pct = 10 + Math.min(85, Math.round((done / totalSeconds) * 85));
      if (pct - lastReport >= 5) {
        lastReport = pct;
        control({ action: "progress", export_id: job.id, progress: pct }).catch(() => {});
      }
    });


    let finalFile = output;
    const flow = options.show_flow || null;
    const ads = (flow?.ad_breaks || []).filter((a) => a.path && assetUrls[a.path]);
    const hasColdOpenFlow =
      Boolean(flow?.cold_open_enabled) &&
      ((Array.isArray(flow?.cold_open_clips) &&
        flow.cold_open_clips.some((c) => Number(c?.end ?? 0) - Number(c?.start ?? 0) > 0.2)) ||
        Number(flow?.cold_open_end ?? 0) - Number(flow?.cold_open_start ?? 0) > 0.2);
    const hasFlow =
      !isSocial && Boolean(flow && (flow.highlight_voiceover_path || flow.intro_path || flow.outro_path || ads.length || hasColdOpenFlow));

    if (hasFlow) {
      console.log(`[${job.id}] adding intro/outro music and ${ads.length} ad break(s)`);
      await control({ action: "progress", export_id: job.id, progress: 92 }).catch(() => {});
      const ext = withVideo ? "mp4" : "wav";
      const width = 1920;
      const height = HEIGHTS[options.upscale] || 1080;

      const prep = async (storagePath, label) => {
        const url = assetUrls[storagePath];
        if (!url) return null;
        const raw = path.join(dir, `${label}-raw`);
        await download(url, raw);
        return normalize(raw, path.join(dir, `${label}.${ext}`), withVideo, width, height);
      };

      let bodyNorm = await normalize(output, path.join(dir, `body-norm.${ext}`), withVideo, width, height);
      // Drop dead air at the very start of the episode so speech follows the intro gap right away.
      {
        let log = "";
        await run(["-hide_banner", "-t", "120", "-i", bodyNorm, "-af", "silencedetect=noise=-40dB:d=0.4", "-vn", "-f", "null", "-"], (l) => (log += l)).catch(() => {});
        const first = /silence_start:\s*(-?[\d.]+)[\s\S]*?silence_end:\s*([\d.]+)/.exec(log);
        const lead = first && Number(first[1]) <= 0.05 ? Number(first[2]) - 0.25 : 0;
        if (lead > 0.3) {
          const trimmedBody = path.join(dir, `body-trim.${ext}`);
          const ok = await run(["-y", "-ss", String(lead), "-i", bodyNorm, trimmedBody]).then(() => true, () => false);
          if (ok) {
            bodyNorm = trimmedBody;
            console.log(`[${job.id}] removed ${lead.toFixed(1)}s of leading silence`);
          }
        }
      }
      const bodyParts = await splitBody(bodyNorm, ads.map((a) => Number(a.at) || 0), dir, ext);

      const fadeSeconds = Math.max(0.2, Number(flow.music_fade_seconds ?? 2));
      const introOverlap = Math.max(0, Number(flow.intro_overlap_seconds ?? 3));
      const outroOverlap = Math.max(0, Number(flow.outro_overlap_seconds ?? 4));
      const duckDb = Number(flow.music_duck_db ?? -14);

      const matchLoudness = flow.normalize_loudness !== false;
      const musicTarget = Number.isFinite(Number(flow.music_target_lufs)) ? Number(flow.music_target_lufs) : -18;

      const introTrim = Number(flow.intro_trim_seconds ?? 0) > 0.2 ? Number(flow.intro_trim_seconds) : 0;

      const prepMusic = async (storagePath, label, trimSeconds = 0) => {
        let clip = await prep(storagePath, label);
        if (!clip) return null;
        if (trimSeconds > 0.2) {
          const trimmed = path.join(dir, `${label}-sting.${ext}`);
          await run(["-y", "-i", clip, "-t", String(trimSeconds), trimmed]);
          clip = trimmed;
          console.log(`[${job.id}] trimmed ${label} to ${trimSeconds}s sting`);
        }
        if (matchLoudness) {
          clip = await normalizeLoudness(clip, path.join(dir, `${label}-lufs.${ext}`), musicTarget, withVideo, label);
        }
        return fadeMusic(clip, path.join(dir, `${label}-fade.${ext}`), withVideo, fadeSeconds);
      };

      const clips = [];
      const voiceover = flow.highlight_voiceover_path ? await prep(flow.highlight_voiceover_path, "opening-voiceover") : null;
      let intro = flow.intro_path ? await prepMusic(flow.intro_path, "intro", introTrim) : null;
      // Title card: show the episode thumbnail full screen for the whole intro (video only).
      if (intro && withVideo && flow.title_card_path && assetUrls[flow.title_card_path]) {
        const img = path.join(dir, "title-card-raw");
        const carded = path.join(dir, `intro-card.${ext}`);
        const ok = await download(assetUrls[flow.title_card_path], img)
          .then(() =>
            run([
              "-y", "-i", intro, "-loop", "1", "-i", img,
              "-filter_complex",
              `[1:v]scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:-1:-1:color=black,fps=${TARGET_FPS},setsar=1,format=yuv420p[img];[0:v][img]overlay=shortest=1[v]`,
              "-map", "[v]", "-map", "0:a", "-shortest",
              "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-c:a", "copy",
              carded,
            ]),
          )
          .then(() => true, () => false);
        if (ok) {
          intro = carded;
          console.log(`[${job.id}] thumbnail title card added over the intro`);
        }
      }
      const outro = flow.outro_path ? await prepMusic(flow.outro_path, "outro") : null;
      // Audio masters blend the music under the first and last words; video keeps sequential clips.
      const fixedIntroGap = Math.max(0, Number(flow.intro_to_episode_gap_seconds ?? 2));
      const voiceoverGap = Math.max(0, Number(flow.highlight_voiceover_gap_seconds ?? 2));
      const blendAudio = !withVideo && Boolean(outro) && outroOverlap > 0.1; // intro stays sequential for the fixed gap

      // Cold open: up to three clips lifted from the episode that play before the intro music.
      const coldGap = Math.max(0, Number(flow.cold_open_gap_seconds ?? 0.6));
      const coldRanges = (
        Array.isArray(flow.cold_open_clips) && flow.cold_open_clips.length
          ? flow.cold_open_clips
          : [{ start: flow.cold_open_start, end: flow.cold_open_end }]
      )
        .slice(0, 3)
        .map((c) => {
          const start = Math.max(0, Number(c.start ?? 0));
          return { start, end: Math.max(start, Number(c.end ?? 0)) };
        })
        .filter((c) => c.end - c.start > 0.2);
      let coldOpen = null;
      if (flow.cold_open_enabled && coldRanges.length) {
        const parts = [];
        for (let i = 0; i < coldRanges.length; i += 1) {
          const part = path.join(dir, `cold-open-${i}.${ext}`);
          const ok = await run([
            "-y",
            "-i",
            bodyNorm,
            "-ss",
            String(coldRanges[i].start),
            "-to",
            String(coldRanges[i].end),
            ...(coldGap > 0.05 ? ["-af", `apad=pad_dur=${coldGap}`] : []),
            part,
          ]).then(
            () => true,
            () => false,
          );
          if (ok) parts.push(part);
        }
        if (parts.length === 1) coldOpen = parts[0];
        else if (parts.length > 1) {
          coldOpen = await joinClips(parts, path.join(dir, `cold-open.${ext}`), "cut", 0, withVideo, dir).catch(
            () => null,
          );
        }
        if (coldOpen) console.log(`[${job.id}] cold open with ${parts.length} cut(s) added`);
      }


      const opening = [];
      if (voiceover) {
        opening.push(voiceover);
        const pause = await makeSilence(path.join(dir, `voiceover-gap.${ext}`), voiceoverGap, withVideo, width, height);
        if (pause) opening.push(pause);
      }
      if (coldOpen) opening.push(coldOpen);
      if (intro) {
        opening.push(intro);
        const pause = await makeSilence(path.join(dir, `intro-gap.${ext}`), fixedIntroGap, withVideo, width, height);
        if (pause) opening.push(pause);
      }

      const bodyAndAds = [];
      for (let i = 0; i < bodyParts.length; i += 1) {
        bodyAndAds.push(bodyParts[i]);
        const ad = ads[i];
        if (ad && i < bodyParts.length - 1) {
          let adClip = await prep(ad.path, `ad-${i}`);
          if (adClip && matchLoudness) {
            adClip = await normalizeLoudness(adClip, path.join(dir, `ad-${i}-lufs.${ext}`), musicTarget, withVideo, `ad ${i + 1}`);
          }
          if (adClip) bodyAndAds.push(adClip);
        }
      }
      if (outro && !blendAudio) bodyAndAds.push(outro);

      let joined = await joinClips(
        bodyAndAds,
        path.join(dir, `body-and-ads.${ext}`),
        flow.transition_style === "wipe" ? "wipe" : flow.transition_style || "crossfade",
        Number(flow.transition_seconds ?? 0.8),
        withVideo,
        dir,
      );

      if (blendAudio) {
        joined = await blendMusicBed(joined, null, outro, path.join(dir, `blended.${ext}`), dir, {
          introOverlap,
          outroOverlap,
          fadeSeconds,
          duckDb,
        });
      }

      if (opening.length) {
        const openingTrack = await joinClips(opening, path.join(dir, `opening.${ext}`), "cut", 0, withVideo, dir);
        joined = await joinClips([openingTrack, joined], path.join(dir, `with-opening.${ext}`), "cut", 0, withVideo, dir);
      }

      if (joined !== output) {
        finalFile = path.join(dir, `final.${job.format}`);
        await run(["-y", "-i", joined, ...encodeArgs(job.format, withVideo, options), finalFile]);
      }
    }

    if (!isSocial && options.polish !== false && flow?.normalize_loudness !== false) {
      const target = loudnessTarget(options);
      const matched = await normalizeLoudness(
        finalFile,
        path.join(dir, `master.${job.format}`),
        target,
        withVideo,
        "episode master",
      );
      if (matched !== finalFile) finalFile = matched;
    }

    const contentType = withVideo ? "video/mp4" : job.format === "wav" ? "audio/wav" : "audio/mpeg";
    console.log(`[${job.id}] uploading result`);
    await upload(uploadInfo, finalFile, contentType);
    await control({ action: "complete", export_id: job.id, output_path: uploadInfo.path });
    console.log(`[${job.id}] complete -> ${uploadInfo.path}`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function handleImport(claim) {
  const { import: imp, upload: uploadInfo } = claim;
  const dir = await mkdtemp(path.join(process.env.WORK_DIR || tmpdir(), "yt-"));
  try {
    console.log(`[import ${imp.id}] downloading ${imp.url}`);
    const out = path.join(dir, "video.mp4");
    const meta = await new Promise((resolve, reject) => {
      const p = spawn("yt-dlp", ["--no-playlist", "-f", "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b",
        "--merge-output-format", "mp4", "--print-json", "--no-simulate", "-o", out, imp.url]);
      let stdout = "", stderr = "";
      p.stdout.on("data", (d) => (stdout += d));
      p.stderr.on("data", (d) => (stderr += d));
      p.on("close", (code) => {
        if (code !== 0) return reject(new Error(`YouTube download failed: ${stderr.trim().split("\n").pop() || code}`));
        try { resolve(JSON.parse(stdout.trim().split("\n").pop())); } catch { resolve({}); }
      });
    });
    const size = (await stat(out)).size;
    if (size > 5 * 1024 ** 3) throw new Error("Video is over 5 GB, too large to import");
    await upload(uploadInfo, out, "video/mp4");
    await control({ action: "complete_import", import_id: imp.id, media_path: uploadInfo.path,
      duration: meta.duration, size, video_title: meta.title });
    console.log(`[import ${imp.id}] complete`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

async function handleVoice(claim) {
  const { voice, upload: uploadInfo } = claim;
  const dir = await mkdtemp(path.join(process.env.WORK_DIR || tmpdir(), "voice-"));
  try {
    console.log(`[voice ${voice.project_id}] making 16 kHz mono track`);
    const out = path.join(dir, "voice.mp3");
    await run(["-y", "-i", voice.source_url, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "libmp3lame", "-b:a", "32k", out]);
    await upload(uploadInfo, out, "audio/mpeg");
    await control({ action: "complete_voice", project_id: voice.project_id, voice_path: uploadInfo.path });
    console.log(`[voice ${voice.project_id}] complete`);
  } finally {
    await rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

let stopping = false;
process.on("SIGINT", () => (stopping = true));
process.on("SIGTERM", () => (stopping = true));

console.log(`PodcastOS render worker ${WORKER_ID} (${WORKER_VERSION}) polling ${CONTROL}`);
let idleMs = POLL_MS;
const idleWait = async () => {
  await new Promise((r) => setTimeout(r, idleMs));
  idleMs = Math.min(idleMs * 2, MAX_IDLE_MS);
};
while (!stopping) {
  try {
    // One combined check covers render jobs, YouTube imports and voice tracks.
    const claim = await control({
      action: "claim_next",
      worker_id: WORKER_ID,
      worker_version: WORKER_VERSION,
      worker_features: WORKER_FEATURES,
    });
    if (claim.job) {
      idleMs = POLL_MS;
      try {
        await handle(claim);
      } catch (err) {
        console.error(`[${claim.job.id}] failed:`, err.message);
        await control({ action: "fail", export_id: claim.job.id, error: err.message }).catch(() => {});
      }
    } else if (claim.import) {
      idleMs = POLL_MS;
      try {
        await handleImport(claim);
      } catch (err) {
        console.error(`[import ${claim.import.id}] failed:`, err.message);
        await control({ action: "fail_import", import_id: claim.import.id, error: err.message }).catch(() => {});
      }
    } else if (claim.voice) {
      idleMs = POLL_MS;
      try {
        await handleVoice(claim);
      } catch (err) {
        console.error(`[voice ${claim.voice.project_id}] failed:`, err.message);
        await control({ action: "fail_voice", project_id: claim.voice.project_id, error: err.message }).catch(() => {});
      }
    } else {
      await idleWait();
    }
  } catch (err) {
    console.error("poll error:", err.message);
    await idleWait();
  }
}
console.log("worker stopped");
