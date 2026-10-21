import { supabase } from "@/integrations/supabase/client";
import { decodeAudio } from "@/lib/posRender";
import type { PosShowAsset, PosShowFlow } from "@/hooks/usePosShowFlow";

/**
 * Browser-side show assembly: stitches intro music, mid roll commercials and outro
 * music around the edited episode audio so an in-app export matches what listeners
 * should hear in the published feed.
 */

const cache = new Map<string, AudioBuffer>();

async function loadAsset(path: string): Promise<AudioBuffer | null> {
  if (cache.has(path)) return cache.get(path)!;
  const { data, error } = await supabase.storage
    .from("podcastos-media")
    .createSignedUrl(path, 60 * 60);
  if (error || !data?.signedUrl) return null;
  const res = await fetch(data.signedUrl);
  if (!res.ok) return null;
  const buffer = await decodeAudio(await res.arrayBuffer());
  cache.set(path, buffer);
  return buffer;
}

const dbToGain = (db: number) => Math.pow(10, db / 20);

export interface ShowFlowResult {
  buffer: AudioBuffer;
  applied: { intro: boolean; outro: boolean; voiceover: boolean; ads: number };
}

/** Resolves the cold open cuts for an episode, newest multi-clip field first. */
export function resolveColdOpenClips(flow?: PosShowFlow | null, maxDuration = Infinity) {
  if (!flow?.cold_open_enabled) return [] as { start: number; end: number }[];
  const raw =
    Array.isArray(flow.cold_open_clips) && flow.cold_open_clips.length
      ? flow.cold_open_clips
      : [{ start: Number(flow.cold_open_start ?? 0), end: Number(flow.cold_open_end ?? 0) }];
  return raw
    .slice(0, 3)
    .map((c) => {
      const start = Math.max(0, Math.min(Number(c.start ?? 0), maxDuration));
      const end = Math.max(start, Math.min(Number(c.end ?? 0), maxDuration));
      return { start, end };
    })
    .filter((c) => c.end - c.start > 0.05);
}

/** Returns true when the episode has any music or commercials to assemble. */
export function hasShowFlow(flow?: PosShowFlow | null) {
  if (!flow) return false;
  const coldOpen = resolveColdOpenClips(flow).length > 0;
  return Boolean(
    flow.highlight_voiceover_asset_id || flow.intro_asset_id || flow.outro_asset_id || flow.ad_breaks?.length || coldOpen,
  );
}


export async function assembleShowFlow(
  main: AudioBuffer,
  flow: PosShowFlow,
  assets: PosShowAsset[],
  onProgress?: (message: string) => void,
): Promise<ShowFlowResult> {
  const pathOf = (id?: string | null) =>
    id ? assets.find((a) => a.id === id)?.storage_path ?? null : null;

  onProgress?.("Loading voiceover, intro, outro and commercials");
  const voiceoverPath = pathOf(flow.highlight_voiceover_asset_id);
  const introPath = pathOf(flow.intro_asset_id);
  const outroPath = pathOf(flow.outro_asset_id);
  const voiceover = voiceoverPath ? await loadAsset(voiceoverPath) : null;
  const intro = introPath ? await loadAsset(introPath) : null;
  const outro = outroPath ? await loadAsset(outroPath) : null;

  const ads: { at: number; buffer: AudioBuffer }[] = [];
  for (const breakItem of flow.ad_breaks ?? []) {
    const path = pathOf(breakItem.asset_id);
    if (!path) continue;
    const buffer = await loadAsset(path);
    if (buffer) ads.push({ at: Math.max(0, Math.min(breakItem.at_seconds, main.duration)), buffer });
  }
  ads.sort((a, b) => a.at - b.at);

  // Cold open: up to three clips lifted from the episode that play before the intro music.
  const coldClips = resolveColdOpenClips(flow, main.duration);
  const hasColdOpen = coldClips.length > 0;
  const coldGap = hasColdOpen ? Math.max(0, Number(flow.cold_open_gap_seconds ?? 0.6)) : 0;
  const voiceoverGap = voiceover ? Math.max(0, Number(flow.highlight_voiceover_gap_seconds ?? 2)) : 0;
  const voiceoverLead = voiceover ? voiceover.duration + voiceoverGap : 0;
  const coldLead = hasColdOpen
    ? coldClips.reduce((sum, c) => sum + (c.end - c.start) + coldGap, 0)
    : 0;

  if (!voiceover && !intro && !outro && !ads.length && !hasColdOpen) {
    return { buffer: main, applied: { intro: false, outro: false, voiceover: false, ads: 0 } };
  }


  const fade = Math.max(0.05, flow.music_fade_seconds ?? 1.5);
  const duck = dbToGain(flow.music_duck_db ?? -14);
  const introTrim = Number(flow.intro_trim_seconds ?? 0) > 0.2 ? Number(flow.intro_trim_seconds) : 0;
  const introDuration = intro ? (introTrim > 0 ? Math.min(introTrim, intro.duration) : intro.duration) : 0;
  const introGap = intro ? Math.max(0, Number(flow.intro_to_episode_gap_seconds ?? 2)) : 0;
  const outroOverlap = outro ? Math.min(flow.outro_overlap_seconds ?? 0, outro.duration - 0.05) : 0;


  // Lay the main audio out in pieces so commercials can slot between them.
  const cuts = [0, ...ads.map((a) => a.at), main.duration];
  const pieces: { start: number; end: number }[] = [];
  for (let i = 0; i < cuts.length - 1; i += 1) {
    if (cuts[i + 1] - cuts[i] > 0.01) pieces.push({ start: cuts[i], end: cuts[i + 1] });
  }

  const coldStart = voiceoverLead;
  const introStart = coldStart + coldLead;
  const introEnd = introStart + introDuration;
  const mainStart = intro ? introEnd + introGap : introStart;

  type Placement = { buffer: AudioBuffer; at: number; offset: number; duration: number };
  const placements: Placement[] = [];
  if (voiceover) {
    placements.push({ buffer: voiceover, at: 0, offset: 0, duration: voiceover.duration });
  }
  if (hasColdOpen) {
    let coldCursor = coldStart;
    coldClips.forEach((c) => {
      placements.push({ buffer: main, at: coldCursor, offset: c.start, duration: c.end - c.start });
      coldCursor += c.end - c.start + coldGap;
    });
  }
  let cursor = mainStart;
  pieces.forEach((piece, index) => {
    placements.push({ buffer: main, at: cursor, offset: piece.start, duration: piece.end - piece.start });
    cursor += piece.end - piece.start;
    const ad = ads[index];
    if (ad && index < pieces.length - 1) {
      placements.push({ buffer: ad.buffer, at: cursor, offset: 0, duration: ad.buffer.duration });
      cursor += ad.buffer.duration;
    }
  });

  const mainEnd = cursor;
  const outroStart = outro ? Math.max(mainStart, mainEnd - outroOverlap) : mainEnd;
  const total = outro ? outroStart + outro.duration : mainEnd;

  const channels = Math.max(
    main.numberOfChannels,
    voiceover?.numberOfChannels ?? 1,
    intro?.numberOfChannels ?? 1,
    outro?.numberOfChannels ?? 1,
  );
  const ctx = new OfflineAudioContext(channels, Math.ceil(total * main.sampleRate) + 1, main.sampleRate);

  onProgress?.("Blending music and commercials");

  placements.forEach((p) => {
    const src = ctx.createBufferSource();
    src.buffer = p.buffer;
    src.connect(ctx.destination);
    src.start(p.at, p.offset, p.duration);
  });

  if (intro) {
    const src = ctx.createBufferSource();
    src.buffer = intro;
    const gain = ctx.createGain();
    src.connect(gain).connect(ctx.destination);
    gain.gain.setValueAtTime(0, introStart);
    gain.gain.linearRampToValueAtTime(1, introStart + Math.min(fade, introDuration / 2));
    gain.gain.setValueAtTime(1, Math.max(introStart, introEnd - fade));
    gain.gain.linearRampToValueAtTime(0, introEnd);
    src.start(introStart, 0, introDuration);
  }

  if (outro) {
    const src = ctx.createBufferSource();
    src.buffer = outro;
    const gain = ctx.createGain();
    src.connect(gain).connect(ctx.destination);
    const under = outroOverlap > 0.1;
    gain.gain.setValueAtTime(0, outroStart);
    gain.gain.linearRampToValueAtTime(under ? duck : 1, outroStart + Math.min(fade, 1));
    if (under) {
      gain.gain.setValueAtTime(duck, Math.max(outroStart, mainEnd - 0.2));
      gain.gain.linearRampToValueAtTime(1, Math.min(total, mainEnd + 0.6));
    }
    gain.gain.setValueAtTime(1, Math.max(outroStart, total - fade));
    gain.gain.linearRampToValueAtTime(0, total);
    src.start(outroStart);
  }

  const rendered = await ctx.startRendering();
  return {
    buffer: rendered,
    applied: { intro: Boolean(intro), outro: Boolean(outro), voiceover: Boolean(voiceover), ads: ads.length },
  };
}

/**
 * Resolves show flow settings into the plain option payload the external render
 * worker understands, so a worker master render includes the cold open, intro and
 * outro music and commercials, exactly like a browser render does.
 */
export function showFlowRenderOptions(
  flow?: PosShowFlow | null,
  assets: PosShowAsset[] = [],
) {
  if (!flow || !hasShowFlow(flow)) return undefined;
  const pathOf = (id?: string | null) =>
    id ? assets.find((a) => a.id === id)?.storage_path ?? null : null;
  return {
    highlight_voiceover_path: pathOf(flow.highlight_voiceover_asset_id),
    highlight_voiceover_gap_seconds: flow.highlight_voiceover_gap_seconds ?? 2,
    intro_to_episode_gap_seconds: flow.intro_to_episode_gap_seconds ?? 2,
    intro_path: pathOf(flow.intro_asset_id),
    title_card_path: flow.title_card_path ?? null,
    outro_path: pathOf(flow.outro_asset_id),
    transition_style: flow.transition_style,
    transition_seconds: flow.transition_seconds,
    music_duck_db: flow.music_duck_db,
    intro_overlap_seconds: flow.intro_overlap_seconds,
    outro_overlap_seconds: flow.outro_overlap_seconds,
    music_fade_seconds: flow.music_fade_seconds,
    intro_trim_seconds: flow.intro_trim_seconds,
    cold_open_enabled: flow.cold_open_enabled,
    cold_open_start: flow.cold_open_start,
    cold_open_end: flow.cold_open_end,
    cold_open_clips: flow.cold_open_clips ?? [],
    cold_open_gap_seconds: flow.cold_open_gap_seconds,
    normalize_loudness: flow.normalize_loudness,
    loudness_target_lufs: flow.loudness_target_lufs,
    music_target_lufs: flow.music_target_lufs,
    lower_thirds: flow.lower_thirds,
    ad_breaks: (flow.ad_breaks ?? [])
      .map((a) => ({ at: a.at_seconds, label: a.label, path: pathOf(a.asset_id) }))
      .filter((a) => Boolean(a.path)),
  };
}
