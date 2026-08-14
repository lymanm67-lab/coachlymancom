import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { UploadCloud, Loader2, Music, Video, X } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { uploadPodcastFile } from "@/lib/posUpload";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePosBrands, usePosUser } from "@/hooks/usePodcastOS";
import { formatBytes } from "@/lib/podcastos";

const ACCEPT_VIDEO = "video/*";
const ACCEPT_AUDIO = "audio/*";

/** Reads a media file's duration in the browser so timing stays accurate. */
function readDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const el = document.createElement(file.type.startsWith("video") ? "video" : "audio");
    const url = URL.createObjectURL(file);
    el.preload = "metadata";
    el.onloadedmetadata = () => {
      const d = Number.isFinite(el.duration) ? el.duration : null;
      URL.revokeObjectURL(url);
      resolve(d);
    };
    el.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    el.src = url;
  });
}

export default function PodcastOSNewEpisode() {
  const navigate = useNavigate();
  const userId = usePosUser();
  const { data: brands } = usePosBrands();
  const { toast } = useToast();
  const videoRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [brandId, setBrandId] = useState<string>("");
  const [guestName, setGuestName] = useState("");
  const [guestTitle, setGuestTitle] = useState("");
  const [guestOrg, setGuestOrg] = useState("");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [autopilot, setAutopilot] = useState(true);

  const pick = (track: "video" | "audio", f: File | null) => {
    if (!f) return;
    if (track === "video") setVideoFile(f);
    else setAudioFile(f);
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
  };

  /** Uploads one track and returns its storage path. */
  const uploadTrack = async (
    f: File,
    range: { from: number; to: number },
  ) => {
    const safeName = f.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
    await uploadPodcastFile(f, path, (fraction) => {
      setProgress(Math.round(range.from + (range.to - range.from) * fraction));
    });
    return path;
  };

  const submit = async () => {
    const primary = videoFile ?? audioFile;
    if (!primary || !userId) return;
    setBusy(true);
    setProgress(10);
    try {
      const duration = (await readDuration(audioFile ?? primary)) ?? (await readDuration(primary));
      const safeName = primary.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
      setProgress(25);

      const twoTracks = Boolean(videoFile && audioFile && audioFile !== videoFile);
      const path = await uploadTrack(primary, { from: 25, to: twoTracks ? 60 : 85 });
      const audioPath =
        audioFile && audioFile !== primary
          ? await uploadTrack(audioFile, { from: 60, to: 85 })
          : null;
      setProgress(88);

      const { data: project, error } = await supabase
        .from("pos_projects")
        .insert({
          user_id: userId,
          brand_id: brandId || null,
          title: title.trim() || safeName,
          status: "ready",
          transcript_status: "pending",
          duration,
          media_path: path,
          media_name: primary.name,
          media_size: primary.size,
          media_type: primary.type,
          audio_path: audioPath ?? (audioFile ? path : null),
          audio_name: audioFile?.name ?? null,
          audio_size: audioFile?.size ?? null,
          audio_type: audioFile?.type ?? null,
          guest_name: guestName.trim() || null,
          guest_title: guestTitle.trim() || null,
          guest_org: guestOrg.trim() || null,
          notes: notes.trim() || null,
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);

      setProgress(100);
      toast({ title: "Episode uploaded" });
      navigate(`/podcastos/project/${project.id}${autopilot ? "?autopilot=1" : ""}`);
    } catch (e) {
      toast({ title: "Upload failed", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <PodcastOSGate>
      <Helmet>
        <title>New episode | PodcastOS Studio</title>
        <meta name="description" content="Upload a podcast recording and start transcript-based editing." />
      </Helmet>
      <StudioShell>
        <h1 className="mb-6 font-heading text-heading-lg">New episode</h1>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recording</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                <div
                  onClick={() => videoRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    pick("video", e.dataTransfer.files?.[0] ?? null);
                  }}
                  className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center hover:border-primary"
                >
                  <Video className="h-7 w-7 text-primary" />
                  {videoFile ? (
                    <>
                      <p className="break-all text-sm font-medium">{videoFile.name}</p>
                      <p className="text-xs text-muted-foreground">{formatBytes(videoFile.size)}</p>
                      <button
                        type="button"
                        aria-label="Remove video track"
                        className="absolute right-2 top-2 rounded p-1 text-muted-foreground hover:text-foreground"
                        onClick={(e) => {
                          e.stopPropagation();
                          setVideoFile(null);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium">Video track</p>
                      <p className="text-xs text-muted-foreground">MP4 or MOV from Zoom</p>
                    </>
                  )}
                  <input
                    ref={videoRef}
                    type="file"
                    accept={ACCEPT_VIDEO}
                    className="hidden"
                    onChange={(e) => pick("video", e.target.files?.[0] ?? null)}
                  />
                </div>

                <div
                  onClick={() => audioRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    pick("audio", e.dataTransfer.files?.[0] ?? null);
                  }}
                  className="relative flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center hover:border-primary"
                >
                  <Music className="h-7 w-7 text-primary" />
                  {audioFile ? (
                    <>
                      <p className="break-all text-sm font-medium">{audioFile.name}</p>
                      <p className="text-xs text-muted-foreground">{formatBytes(audioFile.size)}</p>
                      <button
                        type="button"
                        aria-label="Remove audio track"
                        className="absolute right-2 top-2 rounded p-1 text-muted-foreground hover:text-foreground"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAudioFile(null);
                        }}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-medium">Audio track</p>
                      <p className="text-xs text-muted-foreground">M4A, MP3, or WAV from Zoom</p>
                    </>
                  )}
                  <input
                    ref={audioRef}
                    type="file"
                    accept={ACCEPT_AUDIO}
                    className="hidden"
                    onChange={(e) => pick("audio", e.target.files?.[0] ?? null)}
                  />
                </div>
              </div>
              <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
                <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Zoom splits recordings into separate files. Drop both here. The audio track is used for transcription,
                cleanup, and audio exports, and the video track is kept for the video cut.
              </p>

              <div className="mt-4 flex items-start justify-between gap-4 rounded-lg border p-3">
                <div>
                  <Label htmlFor="autopilot" className="text-sm font-medium">
                    Run autopilot after upload
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Transcribes the recording, then writes titles, show notes, chapters, clips, and social posts.
                  </p>
                </div>
                <Switch id="autopilot" checked={autopilot} onCheckedChange={setAutopilot} />
              </div>
              {busy && (
                <div className="mt-4 space-y-2">
                  <Progress value={progress} />
                  <p className="text-xs text-muted-foreground">
                    Uploading {progress}%. Large recordings resume automatically if the
                    connection drops, so keep this tab open.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Episode details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div>
                <Label>Brand profile</Label>
                <Select value={brandId} onValueChange={setBrandId}>
                  <SelectTrigger>
                    <SelectValue placeholder={brands?.length ? "Choose a brand" : "No brands yet"} />
                  </SelectTrigger>
                  <SelectContent>
                    {(brands ?? []).map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.brand_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label htmlFor="guest">Guest name</Label>
                  <Input id="guest" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="guest-title">Guest title</Label>
                  <Input id="guest-title" value={guestTitle} onChange={(e) => setGuestTitle(e.target.value)} />
                </div>
              </div>
              <div>
                <Label htmlFor="org">Guest company</Label>
                <Input id="org" value={guestOrg} onChange={(e) => setGuestOrg(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="notes">Production notes</Label>
                <Textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
              <Button className="w-full" disabled={(!videoFile && !audioFile) || busy} onClick={submit}>
                {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Upload episode
              </Button>
            </CardContent>
          </Card>
        </div>
      </StudioShell>
    </PodcastOSGate>
  );
}
