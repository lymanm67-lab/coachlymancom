import { useEffect, useRef } from "react";
import { CheckCircle2, Circle, Loader2, MinusCircle, Wand2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { usePosAutopilot, type AutopilotStep } from "@/hooks/usePosAutopilot";

interface Props {
  projectId: string;
  hasTranscript: boolean;
  hasMedia: boolean;
  /** Start automatically once, used right after an upload. */
  autoStart?: boolean;
}

function StepIcon({ state }: { state: AutopilotStep["state"] }) {
  if (state === "running") return <Loader2 className="h-4 w-4 animate-spin text-primary" />;
  if (state === "done") return <CheckCircle2 className="h-4 w-4 text-primary" />;
  if (state === "failed") return <XCircle className="h-4 w-4 text-destructive" />;
  if (state === "skipped") return <MinusCircle className="h-4 w-4 text-muted-foreground" />;
  return <Circle className="h-4 w-4 text-muted-foreground" />;
}

export default function AutopilotCard({ projectId, hasTranscript, hasMedia, autoStart }: Props) {
  const { run, steps, running } = usePosAutopilot(projectId);
  const { toast } = useToast();
  const started = useRef(false);

  const start = async (transcribe: boolean) => {
    try {
      const res = await run({ transcribe });
      if (res.ok) toast({ title: "Autopilot finished", description: "Transcript and content pack are ready." });
      else
        toast({
          title: "Autopilot finished with issues",
          description: "Some steps failed. Retry them from the list below or the AI producer tab.",
          variant: "destructive",
        });
    } catch (e) {
      toast({ title: "Autopilot could not start", description: (e as Error).message, variant: "destructive" });
    }
  };

  useEffect(() => {
    if (autoStart && hasMedia && !started.current) {
      started.current = true;
      void start(!hasTranscript);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart, hasMedia]);

  const finished = steps.filter((s) => s.state === "done" || s.state === "failed" || s.state === "skipped").length;
  const percent = steps.length ? Math.round((finished / steps.length) * 100) : 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-3">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Wand2 className="h-4 w-4 text-primary" />
            Autopilot
          </CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Runs transcription, then every producer output in one pass.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" disabled={running || !hasMedia} onClick={() => start(!hasTranscript)}>
            {running && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {hasTranscript ? "Run producer pack" : "Run full autopilot"}
          </Button>
          {hasTranscript && (
            <Button size="sm" variant="outline" disabled={running} onClick={() => start(true)}>
              Re-transcribe and run
            </Button>
          )}
        </div>
      </CardHeader>
      {steps.length > 0 && (
        <CardContent className="space-y-3">
          <Progress value={percent} />
          <ul className="grid gap-2 sm:grid-cols-2">
            {steps.map((s) => (
              <li key={s.key} className="flex items-start gap-2 text-sm">
                <StepIcon state={s.state} />
                <span className="min-w-0">
                  <span className={s.state === "failed" ? "text-destructive" : undefined}>{s.label}</span>
                  {s.detail && <span className="block text-xs text-muted-foreground">{s.detail}</span>}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      )}
    </Card>
  );
}
