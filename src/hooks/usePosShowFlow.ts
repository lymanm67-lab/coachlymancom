import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { uploadPodcastFile } from "@/lib/posUpload";

export type PosAssetKind = "intro" | "outro" | "commercial" | "stinger";

export interface PosShowAsset {
  id: string;
  user_id: string;
  brand_id: string | null;
  kind: PosAssetKind;
  name: string;
  storage_path: string;
  file_name: string | null;
  file_size: number | null;
  file_type: string | null;
  duration: number | null;
  created_at: string;
}

/** A name/title card burned over the video at a given timestamp. */
export interface PosLowerThird {
  id: string;
  role: "host" | "guest";
  name: string;
  subtitle: string;
  start: number;
  duration: number;
  transition: "fade" | "slide" | "wipe" | "cut";
  /** Visual design template burned into the video. */
  template?: "bar" | "glass" | "block" | "minimal" | "spotlight";
  /** Accent color hex used by the template. */
  accent?: string;
}

/** A commercial inserted at a segment boundary. */
export interface PosAdBreak {
  id: string;
  asset_id: string;
  at_seconds: number;
  label: string;
}

export interface PosShowFlow {
  intro_asset_id: string | null;
  outro_asset_id: string | null;
  /** Female announcer cue played before the approved highlight cuts. */
  highlight_voiceover_asset_id: string | null;
  /** Silence after the announcer cue before the highlights. */
  highlight_voiceover_gap_seconds: number;
  /** Silence after the intro song before the episode begins. */
  intro_to_episode_gap_seconds: number;
  transition_style: "crossfade" | "fade" | "cut" | "stinger";
  transition_seconds: number;
  music_duck_db: number;
  /** Seconds the intro music keeps playing under the first words. */
  intro_overlap_seconds: number;
  /** Seconds the outro music plays under the closing words. */
  outro_overlap_seconds: number;
  /** Fade in / fade out length applied to intro and outro music. */
  music_fade_seconds: number;
  /** Plays only the first N seconds of the intro track. 0 keeps the full track. */
  intro_trim_seconds: number;
  /** Plays a clip from the episode before the intro music. */
  cold_open_enabled: boolean;
  /** Start of the cold open clip, in episode seconds. */
  cold_open_start: number;
  /** End of the cold open clip, in episode seconds. */
  cold_open_end: number;
  /** Up to three cold open cuts played back to back before the intro music. */
  cold_open_clips: { start: number; end: number }[];
  /** Silence between the cold open clip and the intro music. */
  cold_open_gap_seconds: number;
  /** Matches every episode to the same broadcast loudness. */
  normalize_loudness: boolean;
  /** Target loudness for the finished episode, in LUFS. */
  loudness_target_lufs: number;
  /** Target loudness for intro, outro, and ad clips, in LUFS. */
  music_target_lufs: number;
  host_name: string | null;
  lower_thirds: PosLowerThird[];
  ad_breaks: PosAdBreak[];
  /** Storage path of the episode thumbnail shown full screen during the intro (video exports). */
  title_card_path?: string | null;
}

/** Reads a media file's duration in the browser so ad timing math is exact. */
async function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement("audio");
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      resolve(Number.isFinite(el.duration) ? el.duration : null);
      URL.revokeObjectURL(el.src);
    };
    el.onerror = () => resolve(null);
    el.src = URL.createObjectURL(file);
  });
}

export function usePosShowAssets() {
  return useQuery({
    queryKey: ["pos-show-assets"],
    queryFn: async (): Promise<PosShowAsset[]> => {
      const { data, error } = await supabase
        .from("pos_show_assets")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PosShowAsset[];
    },
  });
}

export function useUploadShowAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      file: File;
      kind: PosAssetKind;
      name?: string;
      brandId?: string | null;
      onProgress?: (fraction: number) => void;
    }) => {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to upload.");

      const safeName = input.file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      const path = `${userId}/show-assets/${crypto.randomUUID()}-${safeName}`;
      const duration = await readDuration(input.file);
      await uploadPodcastFile(input.file, path, input.onProgress);

      const { data, error } = await supabase
        .from("pos_show_assets")
        .insert({
          user_id: userId,
          brand_id: input.brandId ?? null,
          kind: input.kind,
          name: input.name?.trim() || input.file.name.replace(/\.[^.]+$/, ""),
          storage_path: path,
          file_name: input.file.name,
          file_size: input.file.size,
          file_type: input.file.type || null,
          duration,
        })
        .select("*")
        .single();
      if (error) throw error;
      return data as PosShowAsset;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-show-assets"] }),
  });
}

export function useDeleteShowAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (asset: PosShowAsset) => {
      await supabase.storage.from("podcastos-media").remove([asset.storage_path]);
      const { error } = await supabase.from("pos_show_assets").delete().eq("id", asset.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-show-assets"] }),
  });
}

/** Saves show flow settings on the project. */
export function useSaveShowFlow(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<PosShowFlow>) => {
      if (!projectId) throw new Error("No project selected");
      const { error } = await supabase
        .from("pos_projects")
        .update(patch as never)
        .eq("id", projectId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-projects"] });
    },
  });
}
