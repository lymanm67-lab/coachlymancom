import { Download, FileText, Music, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import { useCreateExport, usePosExports } from "@/hooks/usePodcastOS";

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

interface Props {
  projectId: string;
  title: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
}

export default function ExportPanel({ projectId, title, segments, speakers }: Props) {
  const { data: jobs } = usePosExports(projectId);
  const createExport = useCreateExport(projectId);
  const { toast } = useToast();
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "episode";
  const nameOf = new Map(speakers.map((s) => [s.id, s.name]));

  const plain = segments
    .filter((s) => !s.removed)
    .map((s) => `[${formatTime(Number(s.start_time))}] ${nameOf.get(s.speaker_id ?? "") ?? "Speaker"}: ${s.edited_text ?? s.text}`)
    .join("\n\n");

  const queue = async (export_type: string, format?: string) => {
    try {
      const res = await createExport.mutateAsync({ export_type, format });
      toast({ title: "Export queued", description: res?.note });
    } catch (e) {
      toast({ title: "Could not queue export", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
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
              <Music className="h-4 w-4" /> Audio cut
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button size="sm" onClick={() => queue("audio", "mp3")} disabled={createExport.isPending}>
              Queue MP3 render
            </Button>
            <p className="text-xs text-muted-foreground">
              Renders your kept segments. Needs the render worker connected.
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
            <Button size="sm" onClick={() => queue("video", "mp4")} disabled={createExport.isPending}>
              Queue MP4 render
            </Button>
            <p className="text-xs text-muted-foreground">Same edit decision list, video output.</p>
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
                  <Button size="sm" variant="ghost" asChild>
                    <a href={job.output_url} target="_blank" rel="noreferrer">
                      <Download className="h-4 w-4" />
                    </a>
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
