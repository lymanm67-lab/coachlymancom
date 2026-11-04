import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { readInvokeError } from "@/hooks/usePodcastOS";
import { CONTENT_KINDS, type PosContentKind } from "@/lib/podcastos";

export type AutopilotStepState = "waiting" | "running" | "done" | "failed" | "skipped";

export interface AutopilotStep {
  key: string;
  label: string;
  state: AutopilotStepState;
  detail?: string;
}

/** Content the autopilot produces by default, in the order it runs. */
export const AUTOPILOT_KINDS: PosContentKind[] = [
  "titles",
  "description",
  "show_notes",
  "chapters",
  "keywords",
  "quotes",
  "clips",
  "social",
];

function kindLabel(kind: PosContentKind) {
  return CONTENT_KINDS.find((k) => k.kind === kind)?.label ?? kind;
}

function initialSteps(withTranscription: boolean, kinds: PosContentKind[]): AutopilotStep[] {
  return [
    {
      key: "transcribe",
      label: "Transcribe and split speakers",
      state: withTranscription ? "waiting" : "skipped",
      detail: withTranscription ? undefined : "Transcript already exists",
    },
    ...kinds.map((kind) => ({ key: kind, label: kindLabel(kind), state: "waiting" as AutopilotStepState })),
  ];
}

export interface RunAutopilotInput {
  /** Skip transcription when the episode already has a transcript. */
  transcribe: boolean;
  kinds?: PosContentKind[];
}

/**
 * Runs the whole production pipeline for one episode: transcription, then every
 * AI producer output, one call at a time so nothing times out. Each step
 * reports its own state so the UI can show live progress.
 */
export function usePosAutopilot(projectId?: string) {
  const qc = useQueryClient();
  const [steps, setSteps] = useState<AutopilotStep[]>([]);
  const [running, setRunning] = useState(false);

  const patch = useCallback((key: string, state: AutopilotStepState, detail?: string) => {
    setSteps((prev) => prev.map((s) => (s.key === key ? { ...s, state, detail } : s)));
  }, []);

  const run = useCallback(
    async ({ transcribe, kinds = AUTOPILOT_KINDS }: RunAutopilotInput) => {
      if (!projectId) throw new Error("No episode selected");
      setRunning(true);
      setSteps(initialSteps(transcribe, kinds));

      const invoke = async (name: string, body: Record<string, unknown>) => {
        const { data, error } = await supabase.functions.invoke(name, { body });
        if (error) throw new Error(await readInvokeError(error));
        if ((data as { error?: string })?.error) throw new Error((data as { error: string }).error);
        return data as Record<string, unknown>;
      };

      // Long recordings exceed the transcriber's file-size limit, so fall back
      // to splitting the audio in the browser and transcribing window by window.
      const runTranscription = async () => {
        const { data: project } = await supabase
          .from("pos_projects")
          .select("audio_path,media_path,audio_size,media_size,media_type,duration")
          .eq("id", projectId)
          .maybeSingle();
        let source = project?.audio_path || project?.media_path;
        let sourceSize = project?.audio_path ? project.audio_size : project?.media_size;
        // An audio track pulled out of a big video has no stored size; it is
        // always long, so treat it as large and split it.
        if (project?.audio_path && sourceSize == null && (project?.media_size ?? 0) >= 300 * 1024 * 1024) {
          sourceSize = 25 * 1024 * 1024;
        }

        // Big videos are too heavy for the browser to decode, so the export
        // server pulls out a small audio track first and the episode keeps it.
        const isBigVideo =
          !project?.audio_path &&
          /video/i.test(project?.media_type ?? "") &&
          (project?.media_size ?? 0) >= 300 * 1024 * 1024;
        if (isBigVideo) {
          const duration = Number(project?.duration) || 6 * 3600;
          patch("transcribe", "running", "Large video: your export server is pulling out the audio");
          const { data: earlier } = await supabase
            .from("pos_exports")
            .select("output_url")
            .eq("project_id", projectId)
            .eq("status", "complete")
            .eq("options->>audio_extract", "true")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();
          let outputPath: string | null = earlier?.output_url ?? null;
          let jobId = "";
          if (!outputPath) {
            const queued = await invoke("podcastos-export", {
              project_id: projectId,
              export_type: "audio",
              format: "mp3",
              ranges: [{ start: 0, end: duration }],
              priority: 90,
              options: { audio_extract: true },
            });
            jobId = (queued.job as { id: string }).id;
          }
          for (let i = 0; i < 720 && !outputPath; i++) {
            await new Promise((r) => setTimeout(r, 5000));
            const { data: job } = await supabase
              .from("pos_exports")
              .select("status,progress,output_url,error_message")
              .eq("id", jobId)
              .maybeSingle();
            if (job?.status === "failed") throw new Error(`Audio extraction failed: ${job.error_message ?? "unknown error"}`);
            if (job?.status === "complete") outputPath = job.output_url;
            else
              patch(
                "transcribe",
                "running",
                job?.status === "queued"
                  ? "Waiting for your export server to pull out the audio"
                  : `Pulling out the audio (${job?.progress ?? 0}%)`,
              );
          }
          if (!outputPath) throw new Error("Audio extraction took too long. Try again later.");
          await supabase
            .from("pos_projects")
            .update({ audio_path: outputPath, audio_type: "audio/mpeg", audio_name: "extracted-audio.mp3" })
            .eq("id", projectId);
          source = outputPath;
          sourceSize = 25 * 1024 * 1024;
        }

        const transcribeLargeRecording = async () => {
          if (!source) throw new Error("Could not find the episode recording.");
          patch("transcribe", "running", "Large file: splitting in your browser");
          const { transcribeInBrowserChunks } = await import("@/lib/posChunkTranscribe");
          return (await transcribeInBrowserChunks(projectId, source, (done, total, detail) =>
            patch("transcribe", "running", detail ?? `Transcribing window ${done} of ${total}`),
          )) as Record<string, unknown>;
        };


        if (sourceSize && sourceSize >= 24 * 1024 * 1024) {
          return transcribeLargeRecording();
        }

        try {
          return await invoke("podcastos-transcribe", { project_id: projectId });
        } catch (e) {
          const message = (e as Error).message ?? "";
          if (!/larger than|too large|24 MB|25 MiB|413/i.test(message)) throw e;
          return transcribeLargeRecording();
        }
      };

      try {
        if (transcribe) {
          patch("transcribe", "running");
          try {
            const res = await runTranscription();
            const skipped = Number(res?.failed_windows ?? 0);
            patch(
              "transcribe",
              "done",
              `${res?.segments ?? 0} lines, ${res?.speakers ?? 0} speakers` +
                (skipped
                  ? `, ${skipped} window${skipped === 1 ? "" : "s"} could not be transcribed (${
                      (res?.gaps as string[] | undefined)?.join(", ") ?? ""
                    })`
                  : ""),
            );

          } catch (e) {
            patch("transcribe", "failed", (e as Error).message);
            return { ok: false, failedAt: "transcribe" as const };
          }
          qc.invalidateQueries({ queryKey: ["pos-project", projectId] });
          qc.invalidateQueries({ queryKey: ["pos-transcript", projectId] });
        }

        let failures = 0;
        for (const kind of kinds) {
          patch(kind, "running");
          try {
            await invoke("podcastos-generate", { project_id: projectId, kind });
            patch(kind, "done");
          } catch (e) {
            failures += 1;
            const msg = (e as Error).message;
            patch(kind, "failed", msg);
            // Out of credits: stop instead of failing every remaining step.
            if (/credits are used up|402/i.test(msg)) {
              for (const k of kinds.slice(kinds.indexOf(kind) + 1)) patch(k, "skipped", "Stopped: AI credits used up");
              break;
            }
          }
          qc.invalidateQueries({ queryKey: ["pos-content", projectId] });
        }
        return { ok: failures === 0, failures };
      } finally {
        setRunning(false);
      }
    },
    [projectId, qc, patch],
  );

  const reset = useCallback(() => setSteps([]), []);

  return { run, reset, steps, running };
}
