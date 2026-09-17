import { useState } from "react";
import { CheckCircle2, AlertTriangle, XCircle, History, Loader2, RotateCcw, Trash2, Save, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatTime, type PosProject, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import {
  usePosContent,
  usePosExports,
  usePosVersions,
  useSaveVersion,
  useRestoreVersion,
  useDeleteVersion,
  useRetryExport,
} from "@/hooks/usePodcastOS";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";

type Level = "pass" | "warn" | "fail";

interface Check {
  label: string;
  level: Level;
  detail: string;
}

const ICON: Record<Level, typeof CheckCircle2> = {
  pass: CheckCircle2,
  warn: AlertTriangle,
  fail: XCircle,
};

const TONE: Record<Level, string> = {
  pass: "text-emerald-600",
  warn: "text-amber-600",
  fail: "text-destructive",
};

interface Props {
  project: PosProject;
  segments: PosSegment[];
  speakers: PosSpeaker[];
  showFlow: PosShowFlow;
}

export default function ProductionCheckPanel({ project, segments, speakers, showFlow }: Props) {
  const { data: content = {} } = usePosContent(project.id);
  const { data: jobs = [] } = usePosExports(project.id);
  const { data: versions = [], isLoading: versionsLoading } = usePosVersions(project.id);
  const save = useSaveVersion(project.id);
  const restore = useRestoreVersion(project.id);
  const removeVersion = useDeleteVersion(project.id);
  const retry = useRetryExport(project.id);
  const [label, setLabel] = useState("");

  const kept = segments.filter((s) => !s.removed);
  const keptSeconds = kept.reduce((n, s) => n + (Number(s.end_time) - Number(s.start_time)), 0);
  const failedJobs = jobs.filter((j) => (j as unknown as { status: string }).status === "failed");

  const checks: Check[] = [
    {
      label: "Recording uploaded",
      level: project.media_path || project.audio_path ? "pass" : "fail",
      detail: project.media_path || project.audio_path ? project.media_name ?? "Media attached" : "Upload the audio or video file first.",
    },
    {
      label: "Transcript ready",
      level: segments.length ? "pass" : "fail",
      detail: segments.length ? `${segments.length} lines, ${formatTime(keptSeconds)} kept` : "Run transcription before editing or publishing.",
    },
    {
      label: "Speakers labeled",
      level: speakers.length >= 2 ? "pass" : speakers.length === 1 ? "warn" : "warn",
      detail: speakers.length
        ? speakers.map((s) => s.name).join(", ")
        : "No speakers detected. Run transcribe and split speakers, or label them by hand.",
    },
    {
      label: "Episode title",
      level: project.title && project.title.trim().length > 8 ? "pass" : "warn",
      detail: project.title ? project.title : "Add a descriptive title.",
    },
    {
      label: "Show notes and description",
      level: project.description && project.description.length > 120 ? "pass" : "warn",
      detail: project.description
        ? `${project.description.length} characters`
        : "Generate the description in the AI producer tab.",
    },
    {
      label: "Social posts drafted",
      level: content["social"] || content["social_posts"] ? "pass" : "warn",
      detail: content["social"] || content["social_posts"] ? "Drafts saved" : "Optional, but helps launch day.",
    },
    {
      label: "Guest details",
      level: project.guest_name ? "pass" : "warn",
      detail: project.guest_name
        ? [project.guest_name, project.guest_title, project.guest_org].filter(Boolean).join(", ")
        : "Add the guest name so lower thirds and show notes fill in.",
    },
    {
      label: "Intro and outro music",
      level: showFlow.intro_asset_id && showFlow.outro_asset_id ? "pass" : "warn",
      detail:
        showFlow.intro_asset_id && showFlow.outro_asset_id
          ? "Both set in music and ads"
          : "Set intro and outro in the music and ads tab for a polished open and close.",
    },
    {
      label: "Highlights opening voiceover",
      level: showFlow.highlight_voiceover_asset_id ? "pass" : "warn",
      detail: showFlow.highlight_voiceover_asset_id
        ? "Female cue and both two-second pauses are set."
        : "Create the female opening cue in the Show flow tab before the final render.",
    },
    {
      label: "Render jobs healthy",
      level: failedJobs.length ? "fail" : "pass",
      detail: failedJobs.length ? `${failedJobs.length} failed job(s). Retry below.` : `${jobs.length} job(s), none failed.`,
    },
    {
      label: "Recovery snapshot saved",
      level: versions.length ? "pass" : "warn",
      detail: versions.length ? `${versions.length} snapshot(s) available` : "Save a snapshot before big transcript edits.",
    },
  ];

  const failing = checks.filter((c) => c.level === "fail").length;
  const warning = checks.filter((c) => c.level === "warn").length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Production check
            {failing === 0 && warning === 0 ? (
              <Badge className="bg-emerald-600">Ready to publish</Badge>
            ) : failing ? (
              <Badge variant="destructive">{failing} blocker{failing === 1 ? "" : "s"}</Badge>
            ) : (
              <Badge variant="secondary">{warning} suggestion{warning === 1 ? "" : "s"}</Badge>
            )}
          </CardTitle>
          <CardDescription>Everything that should be true before this episode goes out.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {checks.map((c) => {
            const Icon = ICON[c.level];
            return (
              <div key={c.label} className="flex items-start gap-3 rounded-md border p-3">
                <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${TONE[c.level]}`} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{c.label}</p>
                  <p className="break-words text-sm text-muted-foreground">{c.detail}</p>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {failedJobs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Failed render jobs</CardTitle>
            <CardDescription>Re-queue a job and the render worker picks it up again.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {failedJobs.map((j) => {
              const job = j as unknown as { id: string; export_type: string; format: string; error_message?: string | null; attempts?: number };
              return (
                <div key={job.id} className="flex flex-wrap items-center gap-3 rounded-md border p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {job.export_type} · {job.format}
                    </p>
                    <p className="break-words text-sm text-muted-foreground">
                      {job.error_message ?? "No error detail"} {job.attempts ? `(attempt ${job.attempts})` : ""}
                    </p>
                  </div>
                  <Button size="sm" variant="outline" disabled={retry.isPending} onClick={() => retry.mutate(job.id)}>
                    <RefreshCw className="mr-1 h-4 w-4" />
                    Retry
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Version history
          </CardTitle>
          <CardDescription>
            Snapshots of the transcript and speakers. One is saved automatically before a delete, and you can restore any
            of them.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Snapshot name (optional)"
              className="h-9 max-w-xs"
            />
            <Button
              size="sm"
              disabled={save.isPending || segments.length === 0}
              onClick={() => {
                save.mutate(label);
                setLabel("");
              }}
            >
              {save.isPending ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
              Save snapshot
            </Button>
          </div>

          {versionsLoading ? (
            <p className="text-sm text-muted-foreground">Loading snapshots.</p>
          ) : versions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No snapshots yet.</p>
          ) : (
            versions.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center gap-3 rounded-md border p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{v.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {v.segment_count} lines · {new Date(v.created_at).toLocaleString()}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={restore.isPending}
                  onClick={() => {
                    if (window.confirm(`Restore "${v.label}"? The current transcript is snapshotted first.`)) {
                      restore.mutate(v);
                    }
                  }}
                >
                  <RotateCcw className="mr-1 h-4 w-4" />
                  Restore
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground"
                  aria-label={`Delete snapshot ${v.label}`}
                  disabled={removeVersion.isPending}
                  onClick={() => removeVersion.mutate(v.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
