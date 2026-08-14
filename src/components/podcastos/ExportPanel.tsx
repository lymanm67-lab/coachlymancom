import { useState } from "react";
import { Download, FileText, Music, Scissors, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import { useBrowserRender, useCreateExport, usePosExports, signExportUrl } from "@/hooks/usePodcastOS";
import { STAGE_COPY, type RenderRange } from "@/lib/posRender";

function download(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

function toSrt(segments: PosSegment[]) {
  const stamp = (s: number) => {
    const total = Math.max(0, s);
    const h = String(Math.floor(total / 3600)).padStart(2, "0");
    const m = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const sec = String(Math.floor(total % 60)).padStart(2, "0");
    const ms = String(Math.floor((total % 1) * 1000)).padStart(3, "0");
    return `${h}:${m}:${sec},${ms}`;
  };
  return segments
    .filter((s) => !s.removed)
    .map((s, i) => `${i + 1}\n${stamp(Number(s.start_time))} --> ${stamp(Number(s.end_time))}\n${s.edited_text ?? s.text}\n`)
    .join("\n");
}

function rangesFrom(segments: PosSegment[]): RenderRange[] {
  return segments.map((s) => ({ start: Number(s.start_time), end: Number(s.end_time) }));
}

interface Props {
  projectId: string;
  title: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
  mediaPath?: string | null;
}

export default function ExportPanel({ projectId, title, segments, speakers, mediaPath }: Props) {
  const { data: jobs } = usePosExports(projectId);
  const createExport = useCreateExport(projectId);
  const render = useBrowserRender(projectId, mediaPath);
  const { toast } = useToast();
  const [opening, setOpening] = useState<string | null>(null);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "episode";
  const nameOf = new Map(speakers.map((s) => [s.id, s.name]));

  const kept = segments.filter((s) => !s.removed);
  const highlighted = kept.filter((s) => s.highlighted);
  const keptSeconds = kept.reduce((sum, s) => sum + (Number(s.end_time) - Number(s.start_time)), 0);
  const clipSeconds = highlighted.reduce((sum, s) => sum + (Number(s.end_time) - Number(s.start_time)), 0);

  const plain = kept
    .map((s) => `[${formatTime(Number(s.start_time))}] ${nameOf.get(s.speaker_id ?? "") ?? "Speaker"}: ${s.edited_text ?? s.text}`)
    .join("\n\n");

  const runRender = async (input: { ranges: RenderRange[]; label: string; exportType: "audio" | "clip" }) => {
    if (!mediaPath) {
      toast({ title: "No media file", description: "Upload the recording first.", variant: "destructive" });
      return;
    }
    try {
      const res = await render.run(input);
      toast({
        title: "Render finished",
        description: `${formatTime(res.seconds)} of audio downloaded${res.savedToLibrary ? " and saved to your library" : ""}.`,
      });
    } catch (e) {
      toast({ title: "Render failed", description: (e as Error).message, variant: "destructive" });
    }
  };

  const queueVideo = async () => {
    try {
      const res = await createExport.mutateAsync({ export_type: "video", format: "mp4" });
      toast({ title: "Video export queued", description: res?.note });
    } catch (e) {
      toast({ title: "Could not queue export", description: (e as Error).message, variant: "destructive" });
    }
  };

  const openExport = async (id: string, output: string) => {
    setOpening(id);
    try {
      const url = await signExportUrl(output);
      if (url) window.open(url, "_blank", "noreferrer");
      else toast({ title: "That file is no longer available", variant: "destructive" });
    } finally {
      setOpening(null);
    }
  };

  return (
    <div className="space-y-6">
      {render.progress && (
        <Card className="border-primary/40">
          <CardContent className="space-y-2 py-4">
            <p className="text-sm font-medium">{STAGE_COPY[render.progress.stage]}</p>
            <Progress value={render.progress.percent} />
            <p className="text-xs text-muted-foreground">
              Keep this tab open while it renders. Everything happens on your computer.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <FileText className="h-4 w-4" /> Transcript
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => download(`${slug}-transcript.txt`, plain)}>
              TXT
            </Button>
            <Button size="sm" variant="outline" onClick={() => download(`${slug}.srt`, toSrt(segments))}>
              SRT
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => download(`${slug}-transcript.json`, JSON.stringify(segments, null, 2), "application/json")}
            >
              JSON
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Music className="h-4 w-4" /> Edited audio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              size="sm"
              disabled={render.busy || !kept.length}
              onClick={() => runRender({ ranges: rangesFrom(kept), label: `${slug}-edited`, exportType: "audio" })}
            >
              {render.busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Render in browser
            </Button>
            <p className="text-xs text-muted-foreground">
              {kept.length} kept segments, about {formatTime(keptSeconds)}. Exports a WAV file.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Scissors className="h-4 w-4" /> Highlight reel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={render.busy || !highlighted.length}
              onClick={() =>
                runRender({ ranges: rangesFrom(highlighted), label: `${slug}-highlights`, exportType: "clip" })
              }
            >
              {render.busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Render highlights
            </Button>
            <p className="text-xs text-muted-foreground">
              {highlighted.length
                ? `${highlighted.length} highlighted segments, about ${formatTime(clipSeconds)}.`
                : "Highlight lines in the transcript editor to build a clip."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Video className="h-4 w-4" /> Video cut
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button size="sm" variant="outline" onClick={queueVideo} disabled={createExport.isPending}>
              Queue MP4 render
            </Button>
            <p className="text-xs text-muted-foreground">
              Video still needs an external render worker. The edit decision list is saved so it can run later.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Export history</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {(jobs ?? []).length === 0 && <p className="text-sm text-muted-foreground">No exports yet.</p>}
          {(jobs ?? []).map((job) => (
            <div key={job.id} className="flex flex-wrap items-center gap-3 rounded-md border p-2 text-sm">
              <Badge variant="outline">{job.export_type}</Badge>
              <span className="font-mono text-xs uppercase">{job.format}</span>
              <span className="text-muted-foreground">{job.edl?.length ?? 0} segments</span>
              <span className="ml-auto flex items-center gap-2">
                {job.status === "queued" || job.status === "processing" ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" /> {job.status} {job.progress}%
                  </>
                ) : (
                  <Badge variant={job.status === "failed" ? "destructive" : "secondary"}>{job.status}</Badge>
                )}
                {job.output_url && (
                  <Button
                    size="sm"
                    variant="ghost"
                    title="Download the rendered file"
                    disabled={opening === job.id}
                    onClick={() => openExport(job.id, job.output_url!)}
                  >
                    {opening === job.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Download className="h-4 w-4" />
                    )}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  title="Download the edit decision list"
                  onClick={() =>
                    download(`${slug}-edl-${job.id.slice(0, 6)}.json`, JSON.stringify(job.edl, null, 2), "application/json")
                  }
                >
                  EDL
                </Button>
              </span>
              {job.error_message && <p className="w-full text-xs text-destructive">{job.error_message}</p>}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
