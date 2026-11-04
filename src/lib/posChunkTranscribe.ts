import { supabase } from "@/integrations/supabase/client";
import { signStorageUrl } from "@/lib/storageSign";

async function readChunkError(error: unknown): Promise<string> {
  const context = (error as { context?: { text?: () => Promise<string> } })?.context;
  if (context?.text) {
    try {
      const body = await context.text();
      return (JSON.parse(body) as { error?: string }).error ?? body;
    } catch {
      // Fall through to the client error message.
    }
  }
  return (error as Error)?.message ?? "Transcription failed";
}

/**
 * Browser-side chunked transcription for long recordings.
 *
 * The built-in transcriber accepts files up to 24 MB, so anything longer than
 * roughly 25 minutes of audio has to be split. We decode the uploaded track in
 * the browser, slice it into windows, encode each window as 16 kHz mono WAV
 * (well under the limit), transcribe them one at a time, then store the
 * assembled transcript with real per-window timestamps.
 */

const WINDOW_SECONDS = 8 * 60;
const TARGET_RATE = 16000;
/** Recordings at or above this size get a server-made voice track first. */
const VOICE_TRACK_BYTES = 120 * 1024 * 1024;

function encodeWav(samples: Float32Array, rate: number): Blob {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const str = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };
  str(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  str(36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: "audio/wav" });
}

export interface ChunkProgress {
  (done: number, total: number, detail?: string): void;
}

/** How many times one window is attempted before it is skipped. */
const CHUNK_ATTEMPTS = 3;
/** How many times the final transcript save is attempted. */
const SAVE_ATTEMPTS = 3;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`;
}


export async function transcribeInBrowserChunks(
  projectId: string,
  audioPathOrUrl: string,
  onProgress?: ChunkProgress,
) {
  // Long recordings use a small 16 kHz mono voice track made by the export
  // server, so the browser never has to unpack hours of full quality audio.
  const { data: proj } = await supabase
    .from("pos_projects")
    .select("voice_path,voice_status,voice_error,media_size,audio_size")
    .eq("id", projectId)
    .maybeSingle();
  let voicePath = proj?.voice_path ?? null;
  const big = Math.max(proj?.media_size ?? 0, proj?.audio_size ?? 0) >= VOICE_TRACK_BYTES;
  if (!voicePath && (big || proj?.voice_status === "queued" || proj?.voice_status === "working")) {
    if (proj?.voice_status !== "queued" && proj?.voice_status !== "working") {
      await supabase.from("pos_projects").update({ voice_status: "queued", voice_error: null }).eq("id", projectId);
    }
    const deadline = Date.now() + 40 * 60_000;
    while (!voicePath) {
      onProgress?.(0, 1, "Export server is making a light voice track for this long recording");
      await sleep(10_000);
      const { data: p } = await supabase
        .from("pos_projects")
        .select("voice_path,voice_status,voice_error")
        .eq("id", projectId)
        .maybeSingle();
      if (p?.voice_path && p.voice_status === "done") voicePath = p.voice_path;
      else if (p?.voice_status === "failed") throw new Error(`Could not make the voice track: ${p.voice_error ?? "unknown error"}`);
      else if (Date.now() > deadline) throw new Error("The export server did not make the voice track in time. Check that it is running, then try again.");
    }
  }
  const signed = await signStorageUrl("podcastos-media", voicePath ?? audioPathOrUrl, 60 * 60 * 3);
  if (!signed) throw new Error("Could not read the recording from storage.");

  onProgress?.(0, 1, "Downloading the recording");
  const res = await fetch(signed);
  if (!res.ok) throw new Error("Could not download the recording.");
  let bytes = await res.arrayBuffer();
  const megabytes = Math.round(bytes.byteLength / (1024 * 1024));

  // Decode straight to 16 kHz so a long recording stays inside browser memory
  // (a 70 minute file decoded at 48 kHz would need well over a gigabyte).
  onProgress?.(0, 1, `Decoding audio from ${megabytes} MB of media`);
  const ctx = new AudioContext({ sampleRate: TARGET_RATE });
  let decoded: AudioBuffer;
  try {
    // decodeAudioData detaches the buffer, so no extra copy is made here.
    decoded = await ctx.decodeAudioData(bytes);
  } catch (e) {
    await ctx.close();
    throw new Error(
      `This browser could not decode the audio out of the ${megabytes} MB file. ` +
        "Upload a separate audio track (M4A or MP3) for this episode, then transcribe again.",
    );
  } finally {
    bytes = new ArrayBuffer(0);
  }
  await ctx.close();


  const total = Math.max(1, Math.ceil(decoded.duration / WINDOW_SECONDS));
  const chunks: { start_time: number; end_time: number; text: string }[] = [];
  const failed: { index: number; start: number; end: number; detail: string }[] = [];
  const startedAt = Date.now();



  for (let i = 0; i < total; i++) {
    const start = i * WINDOW_SECONDS;
    const end = Math.min(decoded.duration, start + WINDOW_SECONDS);
    const length = Math.floor((end - start) * TARGET_RATE);
    if (length < TARGET_RATE) break;

    onProgress?.(
      i,
      total,
      `Window ${i + 1} of ${total} (${clock(start)} to ${clock(end)}): preparing audio`,
    );

    // Downmix this window to mono at the transcription rate.
    const offline = new OfflineAudioContext(1, length, TARGET_RATE);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0, start, end - start);
    const rendered = await offline.startRendering();
    const wav = encodeWav(rendered.getChannelData(0), TARGET_RATE);

    onProgress?.(
      i,
      total,
      `Window ${i + 1} of ${total} (${clock(start)} to ${clock(end)}): transcribing ${Math.round(wav.size / 1024)} KB`,
    );

    // Transcribe this window, retrying transient failures before giving up on it.
    let text = "";
    let lastError = "";
    for (let attempt = 1; attempt <= CHUNK_ATTEMPTS; attempt++) {
      const form = new FormData();
      form.append("project_id", projectId);
      form.append("file", wav, `chunk-${i}.wav`);
      const { data, error } = await supabase.functions.invoke("podcastos-transcribe-chunk", {
        body: form,
      });
      const bodyError = (data as { error?: string } | null)?.error;
      if (!error && bodyError) throw new Error(bodyError);
      if (!error) {
        text = (data as { text?: string })?.text?.trim() ?? "";
        lastError = "";
        break;
      }
      lastError = await readChunkError(error);
      // Out of AI credits is not transient: stop the whole run immediately.
      if (/credits are exhausted/i.test(lastError)) throw new Error(lastError);
      if (attempt < CHUNK_ATTEMPTS) {
        const wait = 2000 * attempt;
        onProgress?.(
          i,
          total,
          `Window ${i + 1} of ${total} failed (${lastError}). Retrying in ${clock(wait / 1000)}`,
        );
        await sleep(wait);
        onProgress?.(
          i,
          total,
          `Window ${i + 1} of ${total}: retry ${attempt + 1} of ${CHUNK_ATTEMPTS}`,
        );
      }
    }

    if (lastError) {
      // Keep going: one bad window should not throw away the rest of the show.
      failed.push({ index: i + 1, start, end, detail: lastError });
    } else if (text) {
      chunks.push({ start_time: start, end_time: end, text });
    }

    const elapsed = (Date.now() - startedAt) / 1000;
    const remaining = ((total - (i + 1)) * elapsed) / (i + 1);
    onProgress?.(
      i + 1,
      total,
      `${i + 1} of ${total} windows done, ${chunks.length} with speech` +
        (failed.length ? `, ${failed.length} skipped` : "") +
        `, about ${clock(remaining)} left`,
    );
  }

  if (!chunks.length) {
    if (failed.length) {
      throw new Error(
        `Transcription failed for all ${failed.length} windows. Last error: ${failed[failed.length - 1].detail}`,
      );
    }
    throw new Error("No speech was detected in this recording.");
  }

  onProgress?.(total, total, "Saving the assembled transcript");

  // Saving is a single short request, so retry it too rather than losing the work.
  let saved: unknown;
  let saveError = "";
  for (let attempt = 1; attempt <= SAVE_ATTEMPTS; attempt++) {
    const { data, error } = await supabase.functions.invoke("podcastos-transcribe", {
      body: { project_id: projectId, chunks },
    });
    const inlineError = (data as { error?: string })?.error;
    if (!error && !inlineError) {
      saved = data;
      saveError = "";
      break;
    }
    saveError = inlineError ?? (await readChunkError(error));
    if (attempt < SAVE_ATTEMPTS) {
      onProgress?.(total, total, `Saving failed (${saveError}). Retrying`);
      await sleep(2000 * attempt);
    }
  }
  if (saveError) throw new Error(`Could not save the transcript: ${saveError}`);

  return {
    ...(saved as Record<string, unknown>),
    windows: total,
    failed_windows: failed.length,
    // Human readable gap list so the studio can tell the user what to re-run.
    gaps: failed.map((f) => `${clock(f.start)} to ${clock(f.end)}`),
  };
}

