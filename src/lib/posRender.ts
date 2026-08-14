/**
 * Browser side render fallback for PodcastOS Studio.
 *
 * Media rendering normally needs an FFmpeg worker. Instead of waiting on one,
 * these helpers cut and stitch the kept ranges of an episode right in the tab
 * using the Web Audio API, then encode the result as a WAV file.
 *
 * Limits worth knowing:
 *  - Audio only. Video files are decoded for their audio track.
 *  - The whole file is decoded in memory, so very long recordings need RAM.
 */

export interface RenderRange {
  start: number;
  end: number;
}

export type RenderStage =
  | "downloading"
  | "decoding"
  | "cutting"
  | "polishing"
  | "encoding"
  | "uploading"
  | "done";

export interface RenderProgress {
  stage: RenderStage;
  percent: number;
}

const FADE_SECONDS = 0.012;

/** Downloads the media file, reporting byte progress when the server sends a length. */
export async function fetchMedia(url: string, onProgress?: (p: RenderProgress) => void): Promise<ArrayBuffer> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not download the media file (${res.status})`);

  const total = Number(res.headers.get("content-length") ?? 0);
  if (!res.body || !total) {
    onProgress?.({ stage: "downloading", percent: 60 });
    return await res.arrayBuffer();
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    onProgress?.({ stage: "downloading", percent: Math.min(99, Math.round((received / total) * 100)) });
  }
  const out = new Uint8Array(received);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out.buffer;
}

export async function decodeAudio(data: ArrayBuffer): Promise<AudioBuffer> {
  const Ctx: typeof AudioContext =
    window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  try {
    return await ctx.decodeAudioData(data.slice(0));
  } finally {
    void ctx.close();
  }
}

/** Merges ranges that touch, drops empty ones, and clamps to the buffer length. */
export function normalizeRanges(ranges: RenderRange[], duration: number): RenderRange[] {
  const clean = ranges
    .map((r) => ({ start: Math.max(0, Number(r.start)), end: Math.min(duration, Number(r.end)) }))
    .filter((r) => r.end - r.start > 0.05)
    .sort((a, b) => a.start - b.start);

  const merged: RenderRange[] = [];
  for (const r of clean) {
    const last = merged[merged.length - 1];
    if (last && r.start - last.end < 0.35) last.end = Math.max(last.end, r.end);
    else merged.push({ ...r });
  }
  return merged;
}

/** Concatenates the ranges into one buffer with short fades so the cuts do not click. */
export async function renderRanges(
  source: AudioBuffer,
  ranges: RenderRange[],
  onProgress?: (p: RenderProgress) => void,
): Promise<AudioBuffer> {
  const clean = normalizeRanges(ranges, source.duration);
  if (!clean.length) throw new Error("There is nothing left to render. Keep at least one segment.");

  const totalSeconds = clean.reduce((sum, r) => sum + (r.end - r.start), 0);
  const rate = source.sampleRate;
  const channels = source.numberOfChannels;
  const OfflineCtx: typeof OfflineAudioContext =
    window.OfflineAudioContext ??
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new OfflineCtx(channels, Math.max(1, Math.ceil(totalSeconds * rate)), rate);

  let cursor = 0;
  clean.forEach((range, index) => {
    const length = range.end - range.start;
    const node = ctx.createBufferSource();
    node.buffer = source;
    const gain = ctx.createGain();
    const fade = Math.min(FADE_SECONDS, length / 4);
    gain.gain.setValueAtTime(0, cursor);
    gain.gain.linearRampToValueAtTime(1, cursor + fade);
    gain.gain.setValueAtTime(1, cursor + length - fade);
    gain.gain.linearRampToValueAtTime(0, cursor + length);
    node.connect(gain).connect(ctx.destination);
    node.start(cursor, range.start, length);
    cursor += length;
    onProgress?.({ stage: "cutting", percent: Math.round(((index + 1) / clean.length) * 100) });
  });

  return await ctx.startRendering();
}

/** 16 bit PCM WAV encoder. Universally playable and needs no extra library. */
export function audioBufferToWav(buffer: AudioBuffer): Blob {
  const channels = buffer.numberOfChannels;
  const frames = buffer.length;
  const bytes = frames * channels * 2;
  const view = new DataView(new ArrayBuffer(44 + bytes));

  const text = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i));
  };

  text(0, "RIFF");
  view.setUint32(4, 36 + bytes, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, bytes, true);

  const data = Array.from({ length: channels }, (_, c) => buffer.getChannelData(c));
  let offset = 44;
  for (let i = 0; i < frames; i += 1) {
    for (let c = 0; c < channels; c += 1) {
      const sample = Math.max(-1, Math.min(1, data[c][i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}

export function saveBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

export const STAGE_COPY: Record<RenderStage, string> = {
  downloading: "Downloading the recording",
  decoding: "Decoding audio",
  cutting: "Cutting and stitching",
  polishing: "Cleaning up the audio",
  encoding: "Writing the file",
  uploading: "Saving to your library",
  done: "Finished",
};

/* ------------------------------------------------------------------ *
 * Studio polish: noise reduction, tone shaping, and level matching.
 * ------------------------------------------------------------------ */

export interface PolishOptions {
  /** Gates and expands down the room tone between phrases. */
  denoise: boolean;
  /** Voice EQ, gentle compression, and peak normalisation. */
  polish: boolean;
}

const WINDOW_SECONDS = 0.02;

/**
 * Downward expander driven by the measured noise floor.
 *
 * The quietest windows in the recording define the floor. Anything close to that
 * floor is pushed further down, so hiss, fans, and room tone fall away while
 * speech stays untouched. Gain moves are smoothed to avoid pumping.
 */
function denoiseInPlace(buffer: AudioBuffer) {
  const rate = buffer.sampleRate;
  const win = Math.max(64, Math.round(WINDOW_SECONDS * rate));
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c));

  // Mono energy per window, used so both channels gate together.
  const windows = Math.ceil(buffer.length / win);
  const rms = new Float32Array(windows);
  for (let w = 0; w < windows; w += 1) {
    const from = w * win;
    const to = Math.min(buffer.length, from + win);
    let sum = 0;
    for (let i = from; i < to; i += 1) {
      let mix = 0;
      for (const data of channels) mix += data[i];
      mix /= channels.length;
      sum += mix * mix;
    }
    rms[w] = Math.sqrt(sum / Math.max(1, to - from));
  }

  const sorted = Float32Array.from(rms).sort();
  const floor = Math.max(1e-5, sorted[Math.floor(sorted.length * 0.1)] || 1e-5);
  const openAt = floor * 4.5;
  const closeAt = floor * 2;

  // Smooth the target gain across windows: fast to open, slower to close.
  const gains = new Float32Array(windows);
  let gain = 1;
  for (let w = 0; w < windows; w += 1) {
    let target: number;
    if (rms[w] >= openAt) target = 1;
    else if (rms[w] <= closeAt) target = 0.08;
    else target = 0.08 + ((rms[w] - closeAt) / (openAt - closeAt)) * 0.92;
    const coeff = target > gain ? 0.6 : 0.12;
    gain += (target - gain) * coeff;
    gains[w] = gain;
  }

  for (const data of channels) {
    for (let w = 0; w < windows; w += 1) {
      const from = w * win;
      const to = Math.min(buffer.length, from + win);
      const start = w === 0 ? gains[0] : gains[w - 1];
      const end = gains[w];
      const span = Math.max(1, to - from);
      for (let i = from; i < to; i += 1) {
        const t = (i - from) / span;
        data[i] *= start + (end - start) * t;
      }
    }
  }
}

/** Voice EQ plus gentle compression, rendered offline. */
async function shapeVoice(buffer: AudioBuffer): Promise<AudioBuffer> {
  const OfflineCtx: typeof OfflineAudioContext =
    window.OfflineAudioContext ??
    (window as unknown as { webkitOfflineAudioContext: typeof OfflineAudioContext }).webkitOfflineAudioContext;
  const ctx = new OfflineCtx(buffer.numberOfChannels, buffer.length, buffer.sampleRate);

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const rumble = ctx.createBiquadFilter();
  rumble.type = "highpass";
  rumble.frequency.value = 80;

  const mud = ctx.createBiquadFilter();
  mud.type = "peaking";
  mud.frequency.value = 220;
  mud.Q.value = 0.9;
  mud.gain.value = -2.5;

  const presence = ctx.createBiquadFilter();
  presence.type = "peaking";
  presence.frequency.value = 3200;
  presence.Q.value = 0.8;
  presence.gain.value = 3;

  const air = ctx.createBiquadFilter();
  air.type = "highshelf";
  air.frequency.value = 8000;
  air.gain.value = 1.5;

  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.knee.value = 8;
  comp.ratio.value = 3;
  comp.attack.value = 0.005;
  comp.release.value = 0.18;

  const makeup = ctx.createGain();
  makeup.gain.value = 1.4;

  source.connect(rumble).connect(mud).connect(presence).connect(air).connect(comp).connect(makeup).connect(ctx.destination);
  source.start(0);
  return await ctx.startRendering();
}

/** Scales the loudest peak to just under full scale. */
function normalizeInPlace(buffer: AudioBuffer, ceiling = 0.94) {
  let peak = 0;
  for (let c = 0; c < buffer.numberOfChannels; c += 1) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i += 1) {
      const abs = Math.abs(data[i]);
      if (abs > peak) peak = abs;
    }
  }
  if (peak <= 0.0001) return;
  const factor = ceiling / peak;
  if (Math.abs(factor - 1) < 0.02) return;
  for (let c = 0; c < buffer.numberOfChannels; c += 1) {
    const data = buffer.getChannelData(c);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.max(-1, Math.min(1, data[i] * factor));
  }
}

/** Runs the enabled cleanup steps over a rendered buffer. */
export async function polishAudio(
  buffer: AudioBuffer,
  options: PolishOptions,
  onProgress?: (p: RenderProgress) => void,
): Promise<AudioBuffer> {
  if (!options.denoise && !options.polish) return buffer;
  let out = buffer;
  if (options.denoise) {
    onProgress?.({ stage: "polishing", percent: 30 });
    denoiseInPlace(out);
  }
  if (options.polish) {
    onProgress?.({ stage: "polishing", percent: 65 });
    out = await shapeVoice(out);
    normalizeInPlace(out);
  }
  onProgress?.({ stage: "polishing", percent: 100 });
  return out;
}
