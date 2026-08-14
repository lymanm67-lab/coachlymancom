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
  encoding: "Writing the file",
  uploading: "Saving to your library",
  done: "Finished",
};
