import { useCallback, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PosBrand, PosExport, PosProject, PosSegment, PosSpeaker, PosContentKind } from "@/lib/podcastos";
import {
  audioBufferToWav,
  decodeAudio,
  fetchMedia,
  renderRanges,
  saveBlob,
  type RenderProgress,
  type RenderRange,
} from "@/lib/posRender";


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

export function useTranscribe(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("podcastos-transcribe", {
        body: { project_id: projectId },
      });
      if (error) throw new Error(await readInvokeError(error));
      if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
      qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
    },
  });
}

export function useGenerate(projectId?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ kind, extra }: { kind: PosContentKind; extra?: string }) => {
      const { data, error } = await supabase.functions.invoke("podcastos-generate", {
        body: { project_id: projectId, kind, extra },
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
    mutationFn: async ({ export_type, format }: { export_type: string; format?: string }) => {
      const { data, error } = await supabase.functions.invoke("podcastos-export", {
        body: { project_id: projectId, export_type, format },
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
