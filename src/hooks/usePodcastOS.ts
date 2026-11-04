import { useCallback, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

import type { PosBrand, PosExport, PosProject, PosSegment, PosSpeaker, PosContentKind } from "@/lib/podcastos";
import {
  audioBufferToWav,
  decodeAudio,
  fetchMedia,
  renderRanges,
  polishAudio,
  saveBlob,
  type PolishOptions,
  type RenderProgress,
  type RenderRange,
} from "@/lib/posRender";
import { assembleShowFlow } from "@/lib/posShowFlow";
import type { PosShowAsset, PosShowFlow } from "@/hooks/usePosShowFlow";




/** Current signed-in user id, or null once auth has resolved. */
export function usePosUser() {
  const [userId, setUserId] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) =>
      setUserId(session?.user?.id ?? null),
    );
    return () => subscription.unsubscribe();
  }, []);
  return userId;
}

export function usePosBrands() {
  return useQuery({
    queryKey: ["pos-brands"],
    queryFn: async (): Promise<PosBrand[]> => {
      const { data, error } = await supabase.from("pos_brands").select("*").order("created_at");
      if (error) throw error;
      return (data ?? []) as PosBrand[];
    },
  });
}

export function usePosProjects() {
  return useQuery({
    queryKey: ["pos-projects"],
    queryFn: async (): Promise<PosProject[]> => {
      const { data, error } = await supabase
        .from("pos_projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as PosProject[];
    },
  });
}

export function usePosProject(id?: string) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: ["pos-project", id],
    queryFn: async (): Promise<PosProject | null> => {
      const { data, error } = await supabase.from("pos_projects").select("*").eq("id", id!).maybeSingle();
      if (error) throw error;
      return data as PosProject | null;
    },
    refetchInterval: (q) =>
      ["processing", "transcribing", "uploading"].includes(
        (q.state.data as PosProject | null)?.transcript_status ?? "",
      )
        ? 5000
        : false,
  });
}

export function usePosTranscript(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-transcript", projectId],
    queryFn: async () => {
      const [{ data: segs, error }, { data: speakers }] = await Promise.all([
        supabase.from("pos_transcript_segments").select("*").eq("project_id", projectId!).order("seq"),
        supabase.from("pos_speakers").select("id,label,name").eq("project_id", projectId!).order("label"),
      ]);
      if (error) throw error;
      return {
        segments: (segs ?? []) as PosSegment[],
        speakers: (speakers ?? []) as PosSpeaker[],
      };
    },
  });
}

export function usePosContent(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-content", projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pos_generated_content")
        .select("content_type,content,updated_at")
        .eq("project_id", projectId!);
      if (error) throw error;
      const map: Record<string, { content: Record<string, unknown>; updated_at: string }> = {};
      for (const row of data ?? []) {
        map[row.content_type] = {
          content: (row.content ?? {}) as Record<string, unknown>,
          updated_at: row.updated_at,
        };
      }
      return map;
    },
  });
}

export function usePosExports(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-exports", projectId],
    // Keeps the progress percentage and ETA moving while a worker renders.
    refetchInterval: (query) => {
      const rows = (query.state.data ?? []) as PosExport[];
      return rows.some((r) => r.status === "queued" || r.status === "processing") ? 5000 : false;
    },
    queryFn: async (): Promise<PosExport[]> => {
      const { data, error } = await supabase
        .from("pos_exports")
        .select("*")
        .eq("project_id", projectId!)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as PosExport[];
    },
  });
}


export function useUpdateSegment(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<PosSegment> }) => {
      const { error } = await supabase.from("pos_transcript_segments").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] }),
  });
}

export function useRenameSpeaker(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const { error } = await supabase.from("pos_speakers").update({ name }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] }),
  });
}

/**
 * Moves every line from one detected speaker onto another, then deletes the
 * emptied speaker. Used to clean up diarization that split one voice in two.
 */
export function useMergeSpeakers(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ fromId, intoId }: { fromId: string; intoId: string }) => {
      if (fromId === intoId) return;
      const { error: moveErr } = await supabase
        .from("pos_transcript_segments")
        .update({ speaker_id: intoId })
        .eq("project_id", projectId!)
        .eq("speaker_id", fromId);
      if (moveErr) throw moveErr;
      const { error: delErr } = await supabase.from("pos_speakers").delete().eq("id", fromId);
      if (delErr) throw delErr;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] }),
  });
}

/**
 * Deletes one detected speaker. Its lines stay in the transcript but become
 * unassigned, so the creator can relabel or re-run speaker detection.
 */
export function useDeleteSpeaker(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (speakerId: string) => {
      const { error: clearErr } = await supabase
        .from("pos_transcript_segments")
        .update({ speaker_id: null })
        .eq("project_id", projectId!)
        .eq("speaker_id", speakerId);
      if (clearErr) throw clearErr;
      const { error } = await supabase.from("pos_speakers").delete().eq("id", speakerId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] }),
  });
}

/**
 * Clears every speaker on the project so speaker detection can start over.
 * Transcript text is preserved; only the speaker assignments are removed.
 */
export function useResetSpeakers(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!projectId) throw new Error("No episode selected");
      const { error: clearErr } = await supabase
        .from("pos_transcript_segments")
        .update({ speaker_id: null })
        .eq("project_id", projectId)
        .not("speaker_id", "is", null);
      if (clearErr) throw clearErr;
      const { error } = await supabase.from("pos_speakers").delete().eq("project_id", projectId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] }),
  });
}

/**
 * Wipes the whole transcript for the project: every line of text and every
 * speaker. Used when the creator wants to re-transcribe from scratch.
 */
export function useDeleteTranscript(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!projectId) throw new Error("No episode selected");
      // Snapshot first so a wipe is recoverable from version history.
      const [{ data: liveSegs }, { data: liveSpeakers }] = await Promise.all([
        supabase.from("pos_transcript_segments").select("*").eq("project_id", projectId).order("seq"),
        supabase.from("pos_speakers").select("*").eq("project_id", projectId),
      ]);
      if ((liveSegs ?? []).length) {
        await supabase.from("pos_transcript_versions").insert({
          project_id: projectId,
          label: `Before delete ${new Date().toLocaleString()}`,
          segments: (liveSegs ?? []) as never,
          speakers: (liveSpeakers ?? []) as never,
          segment_count: (liveSegs ?? []).length,
        });
      }
      const { error: segErr } = await supabase
        .from("pos_transcript_segments")
        .delete()
        .eq("project_id", projectId);
      if (segErr) throw segErr;
      const { error } = await supabase.from("pos_speakers").delete().eq("project_id", projectId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-versions", projectId] });
    },
  });
}

export interface PosVersion {
  id: string;
  label: string;
  segment_count: number;
  created_at: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
}

/** Saved transcript snapshots for an episode, newest first. */
export function usePosVersions(projectId?: string) {
  return useQuery({
    enabled: Boolean(projectId),
    queryKey: ["pos-versions", projectId],
    queryFn: async (): Promise<PosVersion[]> => {
      const { data, error } = await supabase
        .from("pos_transcript_versions")
        .select("*")
        .eq("project_id", projectId!)
        .order("created_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return (data ?? []) as unknown as PosVersion[];
    },
  });
}

/** Stores the current transcript and speakers as a restorable snapshot. */
export function useSaveVersion(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (label?: string) => {
      if (!projectId) throw new Error("No episode selected");
      const [{ data: segs }, { data: speakers }] = await Promise.all([
        supabase.from("pos_transcript_segments").select("*").eq("project_id", projectId).order("seq"),
        supabase.from("pos_speakers").select("*").eq("project_id", projectId),
      ]);
      const { error } = await supabase.from("pos_transcript_versions").insert({
        project_id: projectId,
        label: label?.trim() || `Snapshot ${new Date().toLocaleString()}`,
        segments: (segs ?? []) as never,
        speakers: (speakers ?? []) as never,
        segment_count: (segs ?? []).length,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-versions", projectId] });
      toast({ title: "Snapshot saved" });
    },
    onError: (e: Error) => toast({ title: "Could not save snapshot", description: e.message, variant: "destructive" }),
  });
}

/**
 * Replaces the live transcript with a snapshot. The current state is snapshotted
 * first so a restore can itself be undone.
 */
export function useRestoreVersion(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (version: PosVersion) => {
      if (!projectId) throw new Error("No episode selected");
      const [{ data: liveSegs }, { data: liveSpeakers }] = await Promise.all([
        supabase.from("pos_transcript_segments").select("*").eq("project_id", projectId).order("seq"),
        supabase.from("pos_speakers").select("*").eq("project_id", projectId),
      ]);
      await supabase.from("pos_transcript_versions").insert({
        project_id: projectId,
        label: `Before restore ${new Date().toLocaleString()}`,
        segments: (liveSegs ?? []) as never,
        speakers: (liveSpeakers ?? []) as never,
        segment_count: (liveSegs ?? []).length,
      });

      await supabase.from("pos_transcript_segments").delete().eq("project_id", projectId);
      await supabase.from("pos_speakers").delete().eq("project_id", projectId);

      // Speakers first so segments can point at the restored rows.
      const speakerRows = (version.speakers ?? []).map((s) => ({ ...s, project_id: projectId }));
      if (speakerRows.length) {
        const { error } = await supabase.from("pos_speakers").insert(speakerRows as never);
        if (error) throw error;
      }
      const segRows = (version.segments ?? []).map((s) => ({ ...s, project_id: projectId }));
      if (segRows.length) {
        const { error } = await supabase.from("pos_transcript_segments").insert(segRows as never);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-versions", projectId] });
      toast({ title: "Snapshot restored" });
    },
    onError: (e: Error) => toast({ title: "Restore failed", description: e.message, variant: "destructive" }),
  });
}

/** "MM:SS" or "HH:MM:SS" to seconds. Returns null when unparsable. */
function parseTimecode(value: unknown): number | null {
  const raw = String(value ?? "").trim();
  const m = raw.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  const [, h, mm, ss] = m;
  return Number(h ?? 0) * 3600 + Number(mm) * 60 + Number(ss);
}

export interface ApplyReviewResult {
  applied: number;
  skipped: number;
  versionId: string | null;
}

/**
 * Applies the timestamped notes from an AI episode review onto the transcript:
 * every line covering a fix or weak-spot timestamp gets highlighted so the
 * creator can jump straight to it. A snapshot is taken first so the whole
 * batch can be undone in one click.
 */
export function useApplyReviewFixes(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (review: Record<string, unknown>): Promise<ApplyReviewResult> => {
      if (!projectId) throw new Error("No episode selected");
      const items = [
        ...(Array.isArray(review.fixes) ? (review.fixes as Record<string, unknown>[]) : []),
        ...(Array.isArray(review.weak_spots) ? (review.weak_spots as Record<string, unknown>[]) : []),
      ];
      const times = items.map((i) => parseTimecode(i.time)).filter((t): t is number => t !== null);
      if (!times.length) throw new Error("This review has no usable timestamps");

      const { data: segs, error: segErr } = await supabase
        .from("pos_transcript_segments")
        .select("*")
        .eq("project_id", projectId)
        .order("seq");
      if (segErr) throw segErr;
      const segments = (segs ?? []) as PosSegment[];
      if (!segments.length) throw new Error("Transcribe the episode first");

      const targets = new Set<string>();
      for (const t of times) {
        const hit =
          segments.find((s) => t >= s.start_time && t <= s.end_time) ??
          segments.reduce<PosSegment | null>((best, s) => {
            if (!best) return s;
            return Math.abs(s.start_time - t) < Math.abs(best.start_time - t) ? s : best;
          }, null);
        if (hit) targets.add(hit.id);
      }

      const { data: speakers } = await supabase.from("pos_speakers").select("*").eq("project_id", projectId);
      const { data: snap } = await supabase
        .from("pos_transcript_versions")
        .insert({
          project_id: projectId,
          label: `Before review fixes ${new Date().toLocaleString()}`,
          segments: segments as never,
          speakers: (speakers ?? []) as never,
          segment_count: segments.length,
        })
        .select("id")
        .maybeSingle();

      const ids = [...targets];
      if (ids.length) {
        const { error } = await supabase
          .from("pos_transcript_segments")
          .update({ highlighted: true })
          .in("id", ids);
        if (error) throw error;
      }
      return { applied: ids.length, skipped: times.length - ids.length, versionId: snap?.id ?? null };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-versions", projectId] });
    },
    onError: (e: Error) =>
      toast({ title: "Could not apply fixes", description: e.message, variant: "destructive" }),
  });
}

/** Restores a snapshot by id, used to undo an applied batch of review fixes. */
export function useUndoReviewFixes(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (versionId: string) => {
      if (!projectId) throw new Error("No episode selected");
      const { data, error } = await supabase
        .from("pos_transcript_versions")
        .select("*")
        .eq("id", versionId)
        .maybeSingle();
      if (error) throw error;
      const version = data as unknown as PosVersion | null;
      if (!version) throw new Error("Snapshot no longer available");

      await supabase.from("pos_transcript_segments").delete().eq("project_id", projectId);
      await supabase.from("pos_speakers").delete().eq("project_id", projectId);
      const speakerRows = (version.speakers ?? []).map((s) => ({ ...s, project_id: projectId }));
      if (speakerRows.length) {
        const { error: spErr } = await supabase.from("pos_speakers").insert(speakerRows as never);
        if (spErr) throw spErr;
      }
      const segRows = (version.segments ?? []).map((s) => ({ ...s, project_id: projectId }));
      if (segRows.length) {
        const { error: sgErr } = await supabase.from("pos_transcript_segments").insert(segRows as never);
        if (sgErr) throw sgErr;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
      toast({ title: "Fixes undone" });
    },
    onError: (e: Error) => toast({ title: "Undo failed", description: e.message, variant: "destructive" }),
  });
}

export function useDeleteVersion(projectId?: string) {

  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("pos_transcript_versions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-versions", projectId] }),
  });
}

/** Puts a failed or stalled render job back in the worker queue. */
export function useRetryExport(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (exportId: string) => {
      const { error } = await supabase
        .from("pos_exports")
        .update({
          status: "queued",
          progress: 0,
          error_message: null,
          worker_id: null,
          claimed_at: null,
        })
        .eq("id", exportId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-exports", projectId] });
      toast({ title: "Job re-queued", description: "The render worker will pick it up on its next poll." });
    },
    onError: (e: Error) => toast({ title: "Retry failed", description: e.message, variant: "destructive" }),
  });
}




export function useTranscribe(projectId?: string) {
  const qc = useQueryClient();
  const [progress, setProgress] = useState<string | null>(null);
  const mutation = useMutation({
    mutationFn: async () => {
      if (!projectId) throw new Error("No episode selected");
      const { data: project } = await supabase
        .from("pos_projects")
        .select("audio_path,media_path,audio_size,media_size")
        .eq("id", projectId)
        .maybeSingle();
      const source = project?.audio_path || project?.media_path;
      let sourceSize = project?.audio_path ? project.audio_size : project?.media_size;
      // An audio track pulled out of a big video has no stored size; treat it as large.
      if (project?.audio_path && sourceSize == null && (project?.media_size ?? 0) >= 300 * 1024 * 1024) {
        sourceSize = 25 * 1024 * 1024;
      }

      const report = (done: number, total: number, detail?: string) =>
        setProgress(detail ? `${detail}` : `${done} of ${total} windows done`);

      // Route large recordings directly through complete 16 kHz WAV windows,
      // rather than first sending an upload that the gateway must reject.
      if (source && (sourceSize ?? 0) >= 24 * 1024 * 1024) {
        const { transcribeInBrowserChunks } = await import("@/lib/posChunkTranscribe");
        return await transcribeInBrowserChunks(projectId, source, report);
      }

      const { data, error } = await supabase.functions.invoke("podcastos-transcribe", {
        body: { project_id: projectId },
      });
      const message = error ? await readInvokeError(error) : (data as { error?: string })?.error;
      if (message) {
        // Long recordings exceed the transcriber's file-size limit: split the
        // audio in the browser and transcribe it window by window instead.
        if (/larger than|too large|24 MB|25 MiB|413/i.test(message)) {
          if (!source) throw new Error(message);
          const { transcribeInBrowserChunks } = await import("@/lib/posChunkTranscribe");
          return await transcribeInBrowserChunks(projectId, source, report);
        }
        throw new Error(message);
      }
      return data;
    },

    onSuccess: (data) => {
      const skipped = Number((data as { failed_windows?: number })?.failed_windows ?? 0);
      if (skipped) {
        const gaps = (data as { gaps?: string[] })?.gaps ?? [];
        toast({
          title: "Transcript saved with gaps",
          description: `${skipped} window${skipped === 1 ? "" : "s"} could not be transcribed after 3 tries${
            gaps.length ? `: ${gaps.join(", ")}` : ""
          }. Run Transcribe again to retry those parts.`,
        });
      }
      setProgress(null);
      qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
    },
    onError: () => setProgress(null),

  });

  return { ...mutation, progress };
}



export function useGenerate(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, extra, force }: { kind: PosContentKind; extra?: string; force?: boolean }) => {
      const { data, error } = await supabase.functions.invoke("podcastos-generate", {
        body: { project_id: projectId, kind, extra, force },
      });
      if (error) throw new Error(await readInvokeError(error));
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      return data;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-content", projectId] }),
  });
}

export function useCreateExport(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      export_type,
      format,
      options,
      ranges,
      priority,
    }: {
      export_type: string;
      format?: string;
      options?: Record<string, unknown>;
      /** Optional explicit render window, used by social clips. */
      ranges?: { start: number; end: number }[];
      /** Higher jumps ahead in the worker queue, 0-100. */
      priority?: number;
    }) => {
      const { data, error } = await supabase.functions.invoke("podcastos-export", {
        body: { project_id: projectId, export_type, format, options, ranges, priority },
      });
      if (error) throw new Error(await readInvokeError(error));
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      return data as { note?: string };
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-exports", projectId] }),
  });
}


/** Pulls the real message out of a Supabase functions error. */
export async function readInvokeError(error: unknown): Promise<string> {
  const ctx = (error as { context?: { text?: () => Promise<string> } })?.context;
  if (ctx?.text) {
    try {
      const body = await ctx.text();
      const parsed = JSON.parse(body);
      return parsed?.error ?? body;
    } catch {
      /* fall through */
    }
  }
  return (error as Error)?.message ?? "Something went wrong";
}

/** Signed playback URL for a project's private media file. */
export function usePosMediaUrl(mediaPath?: string | null) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    if (!mediaPath) {
      setUrl(null);
      return;
    }
    supabase.storage
      .from("podcastos-media")
      .createSignedUrl(mediaPath, 60 * 60 * 2)
      .then(({ data }) => {
        if (active) setUrl(data?.signedUrl ?? null);
      });
    return () => {
      active = false;
    };
  }, [mediaPath]);
  return url;
}

export interface BrowserRenderInput {
  /** Ordered ranges of the source media, in seconds. */
  ranges: RenderRange[];
  /** Used for the file name and the export row. */
  label: string;
  exportType: "audio" | "clip";
  /** Save a copy into the studio library, not just the local download. */
  saveToLibrary?: boolean;
  /** Noise reduction and studio polish steps to apply after cutting. */
  polish?: PolishOptions;
  /** Intro music, mid roll commercials and outro music to wrap around the edit. */
  showFlow?: { flow: PosShowFlow; assets: PosShowAsset[] };
}


/**
 * Renders kept segments into a WAV file inside the browser, downloads it, and
 * optionally stores a copy in the studio library. This is the fallback for the
 * FFmpeg render worker.
 */
export function useBrowserRender(projectId?: string, mediaPath?: string | null) {
  const qc = useQueryClient();
  const [progress, setProgress] = useState<RenderProgress | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async ({ ranges, label, exportType, saveToLibrary = true, polish, showFlow }: BrowserRenderInput) => {
      if (!projectId || !mediaPath) throw new Error("This episode has no media file to render");
      setBusy(true);
      setProgress({ stage: "downloading", percent: 0 });
      try {
        const { data: signed, error: signError } = await supabase.storage
          .from("podcastos-media")
          .createSignedUrl(mediaPath, 60 * 60);
        if (signError || !signed?.signedUrl) throw new Error("Could not open the media file");

        const raw = await fetchMedia(signed.signedUrl, setProgress);
        setProgress({ stage: "decoding", percent: 30 });
        const source = await decodeAudio(raw);
        const cut = await renderRanges(source, ranges, setProgress);
        const polished = polish ? await polishAudio(cut, polish, setProgress) : cut;
        let rendered = polished;
        let flowApplied = { intro: false, outro: false, voiceover: false, ads: 0 };
        if (showFlow) {
          setProgress({ stage: "encoding", percent: 72 });
          const assembled = await assembleShowFlow(polished, showFlow.flow, showFlow.assets);
          rendered = assembled.buffer;
          flowApplied = assembled.applied;
        }
        setProgress({ stage: "encoding", percent: 80 });
        const blob = audioBufferToWav(rendered);


        const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "episode";
        saveBlob(`${slug}.wav`, blob);

        let storagePath: string | null = null;
        if (saveToLibrary) {
          setProgress({ stage: "uploading", percent: 90 });
          const { data: session } = await supabase.auth.getSession();
          const userId = session.session?.user?.id;
          if (userId) {
            const path = `${userId}/exports/${projectId}-${Date.now()}.wav`;
            const { error: upErr } = await supabase.storage
              .from("podcastos-media")
              .upload(path, blob, { contentType: "audio/wav", upsert: true });
            if (!upErr) storagePath = path;
          }
        }

        await supabase.from("pos_exports").insert({
          project_id: projectId,
          export_type: exportType,
          format: "wav",
          status: "complete",
          progress: 100,
          edl: ranges as unknown as never,
          output_url: storagePath,
          options: {
            rendered_in: "browser",
            label,
            seconds: rendered.duration,
            denoise: Boolean(polish?.denoise),
            polish: Boolean(polish?.polish),
            show_flow_applied: flowApplied,
          } as unknown as never,
        });

        setProgress({ stage: "done", percent: 100 });
        qc.invalidateQueries({ queryKey: ["pos-exports", projectId] });
        return { seconds: rendered.duration, savedToLibrary: Boolean(storagePath), showFlow: flowApplied };

      } finally {
        setBusy(false);
        setTimeout(() => setProgress(null), 1500);
      }
    },
    [projectId, mediaPath, qc],
  );

  return { run, progress, busy };
}

/** Resolves an export's stored path into a temporary download link. */
export async function signExportUrl(output: string) {
  if (/^https?:\/\//.test(output)) return output;
  const { data } = await supabase.storage.from("podcastos-media").createSignedUrl(output, 60 * 10);
  return data?.signedUrl ?? null;
}

/** Sets the episode title from an AI suggested option. */
export function useSetProjectTitle(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      const { error } = await supabase.from("pos_projects").update({ title }).eq("id", projectId);
      if (error) throw error;
      return title;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-projects"] });
    },
  });
}


/**
 * Cancels every job still waiting in the queue for this episode, so the user can
 * change the order or selection and queue a fresh batch right away. Jobs already
 * rendering are left alone, since the worker owns them.
 */
export function useCancelQueuedExports(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (opts?: { onlyTypes?: string[] }) => {
      let q = supabase
        .from("pos_exports")
        .update({ status: "cancelled", error_message: "Cancelled from the studio" })
        .eq("project_id", projectId ?? "")
        .eq("status", "queued");
      if (opts?.onlyTypes?.length) q = q.in("export_type", opts.onlyTypes);
      const { data, error } = await q.select("id");
      if (error) throw error;
      return (data ?? []).length;
    },
    onSuccess: (count) => {
      qc.invalidateQueries({ queryKey: ["pos-exports", projectId] });
      toast({
        title: count ? `Cancelled ${count} queued render${count === 1 ? "" : "s"}` : "Nothing was waiting",
        description: count ? "Change your selection or order, then queue again." : undefined,
      });
    },
    onError: (e: Error) => toast({ title: "Could not cancel", description: e.message, variant: "destructive" }),
  });
}

/** Pushes queued jobs of the given types to the front of the worker queue. */
export function usePrioritizeExports(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ types, priority = 90 }: { types: string[]; priority?: number }) => {
      const { data, error } = await supabase
        .from("pos_exports")
        .update({ priority })
        .eq("project_id", projectId ?? "")
        .eq("status", "queued")
        .in("export_type", types)
        .select("id");
      if (error) throw error;
      return (data ?? []).length;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["pos-exports", projectId] }),
    onError: (e: Error) => toast({ title: "Could not reorder the queue", description: e.message, variant: "destructive" }),
  });
}
