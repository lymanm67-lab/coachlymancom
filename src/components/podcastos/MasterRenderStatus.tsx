import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, CheckCircle2, Clock, Loader2, RefreshCw, Rocket, ShieldCheck, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  usePosExports,
  useRetryExport,
  useCreateExport,
  useCancelQueuedExports,
  usePrioritizeExports,
  signExportUrl,
} from "@/hooks/usePodcastOS";
import { supabase } from "@/integrations/supabase/client";
import { usePosShowAssets, type PosShowFlow } from "@/hooks/usePosShowFlow";
import { hasShowFlow, showFlowRenderOptions } from "@/lib/posShowFlow";
import type { PosExport } from "@/lib/podcastos";

/** Human friendly countdown, for example "about 4 min left". */
function etaLabel(job: PosExport, ahead = 0): string {
  const startedAt = job.claimed_at ?? job.created_at;
  const elapsed = (Date.now() - new Date(startedAt).getTime()) / 1000;
  if (job.status === "queued") {
    return ahead > 0
      ? `waiting in the render queue, ${ahead} job${ahead === 1 ? "" : "s"} ahead of it`
      : "waiting in the render queue, next up";
  }
  if (!job.progress || job.progress < 3 || elapsed < 10) return "estimating time left";
  const total = (elapsed / job.progress) * 100;
  const remaining = Math.max(0, total - elapsed);
  if (remaining < 60) return "less than a minute left";
  return `about ${Math.round(remaining / 60)} min left`;
}

function labelOf(job: PosExport) {
  const custom = (job.options as Record<string, unknown> | null)?.label;
  return typeof custom === "string" && custom ? custom : `${job.export_type} ${job.format?.toUpperCase() ?? ""}`.trim();
}

interface Props {
  projectId: string;
  /** Path of the file the user picked to publish, validated on demand. */
  selectedPath?: string | null;
  /** Options to re-queue a master render with, when the user asks for one. */
  onRerender?: () => Promise<void> | void;
  /** Episode title, used in the render finished notification. */
  episodeTitle?: string | null;
  /** Show flow settings, so queued masters include cold open, music and ads. */
  showFlow?: PosShowFlow;
}

/**
 * Live view of worker render jobs with a progress percentage, estimated time
 * left, a validation check for the selected file, and a re-render button.
 */
export default function MasterRenderStatus({ projectId, selectedPath, onRerender, episodeTitle, showFlow }: Props) {
  const { toast } = useToast();
  const { data: showAssets = [] } = usePosShowAssets();
  const flowOptions = useMemo(() => showFlowRenderOptions(showFlow, showAssets), [showFlow, showAssets]);
  const flowReady = Boolean(flowOptions);
  const { data: jobs } = usePosExports(projectId);
  const retry = useRetryExport(projectId);
  const createExport = useCreateExport(projectId);
  const prioritize = usePrioritizeExports(projectId);
  const cancelQueued = useCancelQueuedExports(projectId);
  const [checking, setChecking] = useState(false);
  const [check, setCheck] = useState<{ ok: boolean; message: string } | null>(null);

  const active = useMemo(
    () => (jobs ?? []).filter((j) => j.status === "queued" || j.status === "processing"),
    [jobs],
  );
  const queuedCount = useMemo(() => active.filter((j) => j.status === "queued").length, [active]);
  /** Last time the worker touched anything, so we can tell "idle" from "backed up". */
  const workerLastSeen = useMemo(() => {
    const stamps = (jobs ?? [])
      .filter((j) => j.status === "processing" || j.status === "complete" || j.status === "completed")
      .map((j) => new Date(j.updated_at ?? j.created_at).getTime())
      .filter((n) => Number.isFinite(n));
    return stamps.length ? Math.max(...stamps) : null;
  }, [jobs]);
  const workerStale = workerLastSeen !== null && Date.now() - workerLastSeen > 10 * 60 * 1000;

  /** Notify when the whole queue drains, so the user knows Publish is ready. */
  const [emailAlert, setEmailAlert] = useState(
    () => localStorage.getItem("pos-render-email-alert") === "1",
  );
  const prevActive = useRef<number | null>(null);
  const notifiedRef = useRef(false);

  useEffect(() => {
    localStorage.setItem("pos-render-email-alert", emailAlert ? "1" : "0");
  }, [emailAlert]);

  useEffect(() => {
    if (!jobs) return;
    const count = active.length;
    const before = prevActive.current;
    prevActive.current = count;
    if (count > 0) {
      notifiedRef.current = false;
      return;
    }
    if (before === null || before === 0 || notifiedRef.current) return;
    notifiedRef.current = true;

    const anyFailed = (jobs ?? []).some((j) => j.status === "failed");
    const title = anyFailed ? "Renders finished with errors" : "All renders complete";
    const description = anyFailed
      ? "One or more renders failed. Check the details below before publishing."
      : "The queue is empty. You can move to the Publish tab.";
    toast({ title, description });

    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      try {
        new Notification(title, { body: description });
      } catch {
        /* notifications can be blocked mid-session */
      }
    }

    if (emailAlert) {
      const files = (jobs ?? [])
        .filter((j) => j.status === "complete" || j.status === "completed")
        .slice(0, 10)
        .map((j) => labelOf(j));
      supabase.functions
        .invoke("podcastos-notify-render", {
          body: { title: episodeTitle ?? "Your episode", files, link: window.location.href },
        })
        .catch(() => undefined);
    }
  }, [jobs, active.length, emailAlert, episodeTitle, toast]);

  const enableEmailAlert = async (on: boolean) => {
    setEmailAlert(on);
    if (on && typeof Notification !== "undefined" && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {
        /* ignore */
      }
    }
  };


  const aheadOf = (job: PosExport) =>
    active.filter(
      (j) =>
        j.id !== job.id &&
        (j.status === "processing" ||
          new Date(j.created_at).getTime() < new Date(job.created_at).getTime()),
    ).length;

  const lastFailed = useMemo(() => (jobs ?? []).find((j) => j.status === "failed"), [jobs]);
  const lastDone = useMemo(
    () => (jobs ?? []).find((j) => (j.status === "complete" || j.status === "completed") && j.output_url),
    [jobs],
  );

  const validate = async () => {
    if (!selectedPath) {
      toast({ title: "Pick a file first", variant: "destructive" });
      return;
    }
    setChecking(true);
    setCheck(null);
    try {
      const url = await signExportUrl(selectedPath);
      if (!url) throw new Error("That file is no longer in storage");
      const head = await fetch(url, { method: "HEAD" });
      if (!head.ok) throw new Error(`Storage returned ${head.status}`);
      const size = Number(head.headers.get("content-length") ?? 0);
      const type = head.headers.get("content-type") ?? "unknown";
      if (!size) throw new Error("The file is empty");
      setCheck({
        ok: true,
        message: `Ready to publish. ${(size / 1024 / 1024).toFixed(1)} MB, ${type}.`,
      });
    } catch (e) {
      setCheck({ ok: false, message: (e as Error).message });
    } finally {
      setChecking(false);
    }
  };

  const rerender = async () => {
    try {
      if (onRerender) {
        await onRerender();
      } else {
        const res = await createExport.mutateAsync({
          export_type: "audio",
          format: "mp3",
          options: {
            label: flowReady ? "Full episode master" : "Master audio",
            show_flow: flowOptions,
          },
        });
        toast({ title: "Master render queued", description: (res as { note?: string })?.note });
        return;
      }
    } catch (e) {
      toast({ title: "Could not queue the render", description: (e as Error).message, variant: "destructive" });
    }
  };

  /** Queues a master render that jumps ahead of every queued social clip. */
  const renderMasterFirst = async () => {
    try {
      await prioritize.mutateAsync({ types: ["audio", "video"], priority: 90 });
      const res = await createExport.mutateAsync({
        export_type: "audio",
        format: "mp3",
        priority: 95,
        options: {
          label: flowReady ? "Full episode master (priority)" : "Master audio (priority)",
          show_flow: flowOptions,
        },
      });
      toast({
        title: "Master render moved to the front",
        description:
          (res as { note?: string })?.note ??
          "It runs before the queued social clips. Anything already rendering finishes first.",
      });
    } catch (e) {
      toast({ title: "Could not prioritise the master", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <Card className="border-primary/30">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock className="h-4 w-4 text-primary" /> Master render status
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {active.length === 0 && (
          <p className="text-sm text-muted-foreground">
            {lastDone
              ? `No render running. Latest finished file: ${labelOf(lastDone)}.`
              : "No render running yet. Queue a master render when your edit is ready."}
          </p>
        )}

        {active.map((job) => (
          <div key={job.id} className="space-y-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="font-medium">{labelOf(job)}</span>
              <Badge variant="outline">{job.status}</Badge>
              <span className="ml-auto font-mono text-sm">{job.progress ?? 0}%</span>
            </div>
            <Progress value={job.progress ?? 0} />
            <p className="text-xs text-muted-foreground">
              {etaLabel(job, aheadOf(job))}
              {job.worker_id ? ` on ${job.worker_id}` : ""}. You can leave this page, the render keeps going.
            </p>
          </div>
        ))}

        {queuedCount > 1 && (
          <p className="text-xs text-muted-foreground">
            {queuedCount} renders are lined up for this episode. The worker runs them one at a time, so a big batch of
            social clips will delay the master file.
          </p>
        )}

        {workerStale && queuedCount > 0 && (
          <p className="text-xs text-destructive">
            The render worker has not reported in over 10 minutes, so the queue may be stalled. Restart the worker
            container, then use Try that render again.
          </p>
        )}

        {lastFailed && active.length === 0 && (
          <div className="space-y-2 rounded-lg border border-destructive/40 p-3">
            <p className="flex items-center gap-2 text-sm font-medium text-destructive">
              <XCircle className="h-4 w-4" /> Last render failed
            </p>
            {lastFailed.error_message && (
              <p className="text-xs text-muted-foreground">{lastFailed.error_message}</p>
            )}
            <Button size="sm" variant="outline" disabled={retry.isPending} onClick={() => retry.mutate(lastFailed.id)}>
              {retry.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
              Try that render again
            </Button>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" disabled={checking || !selectedPath} onClick={validate}>
            {checking ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            Validate selected file
          </Button>
          <Button size="sm" variant="secondary" disabled={createExport.isPending} onClick={rerender}>
            {createExport.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Re-render master
          </Button>
          <Button size="sm" disabled={createExport.isPending || prioritize.isPending} onClick={renderMasterFirst}>
            {prioritize.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Rocket className="mr-2 h-4 w-4" />
            )}
            Render master first
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={cancelQueued.isPending || queuedCount === 0}
            onClick={() => cancelQueued.mutate({ onlyTypes: ["social_clip"] })}
          >
            {cancelQueued.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Clear queued clips
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
          <div className="space-y-1">
            <Label htmlFor="pos-render-alert" className="flex items-center gap-2 text-sm">
              <Bell className="h-4 w-4 text-primary" /> Tell me when the queue is done
            </Label>
            <p className="text-xs text-muted-foreground">
              You always get an in app alert. Turn this on to also get an email when every render finishes, so you can
              move to the Publish tab.
            </p>
          </div>
          <Switch id="pos-render-alert" checked={emailAlert} onCheckedChange={enableEmailAlert} />
        </div>


        {check && (
          <p
            className={`flex items-center gap-2 text-xs ${check.ok ? "text-muted-foreground" : "text-destructive"}`}
          >
            {check.ok ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <XCircle className="h-4 w-4" />}
            {check.message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
