/**
 * Mock studio soundcheck.
 *
 * Runs a short throwaway test take before a live recording so you can confirm
 * mic, camera, and screen share all work. Nothing here is uploaded or saved.
 */
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, CircleDot, Loader2, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { formatBytes } from "@/lib/podcastos";
import {
  MultiTrackRecorder,
  recorderSupported,
  type RecordedTrack,
  type RecorderSources,
} from "@/lib/posRecorder";

type CheckState = "pass" | "warn" | "fail";

interface CheckResult {
  label: string;
  state: CheckState;
  detail: string;
}

interface Props {
  sources: RecorderSources;
  micId?: string;
  camId?: string;
  /** Blocks the test while the real session is armed or recording. */
  disabled?: boolean;
}

const TEST_SECONDS = 8;

const KIND_LABEL: Record<string, string> = {
  mic: "Microphone",
  camera: "Camera",
  screen: "Screen share",
};

export default function SoundCheckPanel({ sources, micId, camId, disabled }: Props) {
  const { toast } = useToast();
  const recorderRef = useRef<MultiTrackRecorder | null>(null);
  const meterRef = useRef<number | null>(null);
  const peakRef = useRef(0);
  const silentRef = useRef(0);
  const samplesRef = useRef(0);

  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(TEST_SECONDS);
  const [level, setLevel] = useState(0);
  const [tracks, setTracks] = useState<RecordedTrack[]>([]);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);

  const supported = recorderSupported();

  useEffect(
    () => () => {
      if (meterRef.current) window.clearInterval(meterRef.current);
      recorderRef.current?.release();
      tracks.forEach((t) => URL.revokeObjectURL(t.url));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const reset = () => {
    tracks.forEach((t) => URL.revokeObjectURL(t.url));
    setTracks([]);
    setChecks(null);
    setLevel(0);
    setRemaining(TEST_SECONDS);
  };

  const evaluate = (recorded: RecordedTrack[]) => {
    const results: CheckResult[] = [];
    const peak = peakRef.current;
    const silentRatio = samplesRef.current ? silentRef.current / samplesRef.current : 1;

    if (sources.mic || sources.camera) {
      if (peak < 0.02) {
        results.push({
          label: "Mic input",
          state: "fail",
          detail: "No sound detected. Check the mic is unmuted and the right device is selected.",
        });
      } else if (peak < 0.12 || silentRatio > 0.8) {
        results.push({
          label: "Mic input",
          state: "warn",
          detail: `Very quiet (peak ${Math.round(peak * 100)}%). Move closer or raise the input gain.`,
        });
      } else if (peak > 0.97) {
        results.push({
          label: "Mic input",
          state: "warn",
          detail: "Peaking near clipping. Lower the input gain a little.",
        });
      } else {
        results.push({
          label: "Mic input",
          state: "pass",
          detail: `Healthy level (peak ${Math.round(peak * 100)}%).`,
        });
      }
    }

    for (const kind of ["mic", "camera", "screen"] as const) {
      if (!sources[kind]) continue;
      const track = recorded.find((t) => t.kind === kind);
      if (!track || track.size < 1024) {
        results.push({
          label: `${KIND_LABEL[kind]} capture`,
          state: "fail",
          detail: "Nothing was captured on this track.",
        });
      } else {
        results.push({
          label: `${KIND_LABEL[kind]} capture`,
          state: "pass",
          detail: `${formatBytes(track.size)} recorded over ${TEST_SECONDS} seconds.`,
        });
      }
    }

    if (!sources.mic) {
      results.push({
        label: "Separate mic track",
        state: "warn",
        detail: "Turn on the microphone track so transcription and audio exports have clean audio.",
      });
    }

    setChecks(results);
  };

  const runTest = async () => {
    reset();
    const rec = new MultiTrackRecorder();
    recorderRef.current = rec;
    peakRef.current = 0;
    silentRef.current = 0;
    samplesRef.current = 0;

    try {
      await rec.prepare(sources, micId || undefined, camId || undefined);
    } catch (e) {
      rec.release();
      recorderRef.current = null;
      toast({
        title: "Soundcheck could not start",
        description: (e as Error).message,
        variant: "destructive",
      });
      return;
    }

    setRunning(true);
    rec.start(sources);

    meterRef.current = window.setInterval(() => {
      const v = rec.level();
      setLevel(v);
      peakRef.current = Math.max(peakRef.current, v);
      samplesRef.current += 1;
      if (v < 0.02) silentRef.current += 1;
    }, 100);

    const started = Date.now();
    const countdown = window.setInterval(() => {
      setRemaining(Math.max(0, TEST_SECONDS - Math.round((Date.now() - started) / 1000)));
    }, 250);

    window.setTimeout(async () => {
      window.clearInterval(countdown);
      if (meterRef.current) window.clearInterval(meterRef.current);
      meterRef.current = null;
      const recorded = (await rec.stop()).filter((t) => t.size > 0);
      recorderRef.current = null;
      setTracks(recorded);
      evaluate(recorded);
      setRunning(false);
      setLevel(0);
    }, TEST_SECONDS * 1000);
  };

  const failures = checks?.filter((c) => c.state === "fail").length ?? 0;
  const warnings = checks?.filter((c) => c.state === "warn").length ?? 0;

  return (
    <Card className="border-primary/40">
      <CardHeader>
        <CardTitle className="text-base">Mock studio soundcheck</CardTitle>
        <CardDescription>
          Record a {TEST_SECONDS} second test take and review it before you go live. Nothing is uploaded or saved.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!supported && (
          <p className="flex items-start gap-2 text-sm text-destructive">
            <AlertTriangle className="mt-0.5 h-4 w-4" />
            This browser cannot record. Use a recent Chrome, Edge, or Firefox on desktop.
          </p>
        )}

        {running && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 font-medium">
                <CircleDot className="h-3 w-3 animate-pulse fill-destructive text-destructive" />
                Test take running
              </span>
              <span className="text-muted-foreground">{remaining}s left</span>
            </div>
            <Label className="text-xs text-muted-foreground">Say a few words at your normal volume</Label>
            <Progress value={Math.min(100, Math.round(level * 140))} />
          </div>
        )}

        {checks && (
          <div className="space-y-3">
            <p className="text-sm font-medium">
              {failures > 0
                ? `${failures} problem${failures === 1 ? "" : "s"} to fix before recording`
                : warnings > 0
                  ? "Ready, with a couple of things to tidy up"
                  : "All clear. You are ready to record."}
            </p>
            <ul className="space-y-2">
              {checks.map((c) => (
                <li key={c.label} className="flex items-start gap-2 text-sm">
                  {c.state === "pass" ? (
                    <Check className="mt-0.5 h-4 w-4 text-primary" />
                  ) : c.state === "warn" ? (
                    <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-500" />
                  ) : (
                    <X className="mt-0.5 h-4 w-4 text-destructive" />
                  )}
                  <span>
                    <span className="font-medium">{c.label}: </span>
                    <span className="text-muted-foreground">{c.detail}</span>
                  </span>
                </li>
              ))}
            </ul>

            {tracks.length > 0 && (
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Play back your test take</Label>
                {tracks.map((t) => (
                  <div key={t.kind} className="rounded-md border p-3">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="font-medium">{KIND_LABEL[t.kind]}</span>
                      <span className="text-muted-foreground">{formatBytes(t.size)}</span>
                    </div>
                    {t.kind === "mic" ? (
                      <audio src={t.url} controls className="w-full" />
                    ) : (
                      <video src={t.url} controls className="max-h-56 w-full rounded bg-black" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <Button onClick={runTest} disabled={!supported || running || disabled}>
            {running ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CircleDot className="mr-2 h-4 w-4" />}
            {checks ? "Run test again" : "Run test take"}
          </Button>
          {checks && !running && (
            <Button variant="ghost" onClick={reset}>
              <RotateCcw className="mr-2 h-4 w-4" /> Clear results
            </Button>
          )}
        </div>
        {disabled && (
          <p className="text-xs text-muted-foreground">
            Cancel the armed session above to run a soundcheck.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
