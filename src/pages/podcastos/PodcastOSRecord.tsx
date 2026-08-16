import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Circle, Loader2, Mic, MonitorUp, Pause, Play, Square, Video, AlertTriangle } from "lucide-react";
import StudioShell from "@/components/podcastos/StudioShell";
import SoundCheckPanel from "@/components/podcastos/SoundCheckPanel";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePosBrands, usePosUser } from "@/hooks/usePodcastOS";
import { formatBytes, formatTime } from "@/lib/podcastos";
import {
  MultiTrackRecorder,
  extensionFor,
  readBlobDuration,
  recorderSupported,
  type RecordedTrack,
  type RecorderSources,
} from "@/lib/posRecorder";

type Phase = "idle" | "armed" | "recording" | "paused" | "review" | "saving";

const KIND_LABEL: Record<string, string> = {
  mic: "Microphone",
  camera: "Camera",
  screen: "Screen share",
};

export default function PodcastOSRecord() {
  const navigate = useNavigate();
  const userId = usePosUser();
  const { data: brands } = usePosBrands();
  const { toast } = useToast();

  const recorderRef = useRef<MultiTrackRecorder | null>(null);
  const cameraPreview = useRef<HTMLVideoElement | null>(null);
  const screenPreview = useRef<HTMLVideoElement | null>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [sources, setSources] = useState<RecorderSources>({ mic: true, camera: true, screen: false });
  const [mics, setMics] = useState<MediaDeviceInfo[]>([]);
  const [cams, setCams] = useState<MediaDeviceInfo[]>([]);
  const [micId, setMicId] = useState<string>("");
  const [camId, setCamId] = useState<string>("");
  const [level, setLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [tracks, setTracks] = useState<RecordedTrack[]>([]);
  const [title, setTitle] = useState("");
  const [brandId, setBrandId] = useState("");
  const [guestName, setGuestName] = useState("");
  const [autopilot, setAutopilot] = useState(true);
  const [progress, setProgress] = useState(0);

  const supported = recorderSupported();
  const live = phase === "recording" || phase === "paused";

  // Device list becomes readable only after permission is granted.
  useEffect(() => {
    if (!supported) return;
    navigator.mediaDevices
      .enumerateDevices()
      .then((d) => {
        setMics(d.filter((x) => x.kind === "audioinput"));
        setCams(d.filter((x) => x.kind === "videoinput"));
      })
      .catch(() => undefined);
  }, [supported, phase]);

  // Meter and timer while recording.
  useEffect(() => {
    if (phase !== "recording" && phase !== "armed") return;
    const id = window.setInterval(() => {
      setLevel(recorderRef.current?.level() ?? 0);
      if (phase === "recording") setElapsed((s) => s + 0.2);
    }, 200);
    return () => window.clearInterval(id);
  }, [phase]);

  // Guard against losing a take by closing the tab.
  useEffect(() => {
    if (!live) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [live]);

  useEffect(() => () => recorderRef.current?.release(), []);

  const arm = async () => {
    const rec = new MultiTrackRecorder();
    recorderRef.current = rec;
    try {
      const streams = await rec.prepare(sources, micId || undefined, camId || undefined);
      if (cameraPreview.current && streams.cameraStream) {
        cameraPreview.current.srcObject = streams.cameraStream;
        void cameraPreview.current.play();
      }
      if (screenPreview.current && streams.screenStream) {
        screenPreview.current.srcObject = streams.screenStream;
        void screenPreview.current.play();
      }
      setPhase("armed");
    } catch (e) {
      rec.release();
      recorderRef.current = null;
      toast({ title: "Could not access your devices", description: (e as Error).message, variant: "destructive" });
    }
  };

  const begin = () => {
    if (!recorderRef.current) return;
    setElapsed(0);
    recorderRef.current.start(sources);
    setPhase("recording");
  };

  const togglePause = () => {
    if (!recorderRef.current) return;
    if (phase === "recording") {
      recorderRef.current.pause();
      setPhase("paused");
    } else {
      recorderRef.current.resume();
      setPhase("recording");
    }
  };

  const finish = async () => {
    if (!recorderRef.current) return;
    const result = await recorderRef.current.stop();
    recorderRef.current = null;
    setTracks(result.filter((t) => t.size > 0));
    setPhase("review");
    if (!title) {
      setTitle(`Studio session ${new Date().toLocaleDateString()}`);
    }
  };

  const discard = () => {
    tracks.forEach((t) => URL.revokeObjectURL(t.url));
    setTracks([]);
    setElapsed(0);
    setPhase("idle");
  };

  const upload = async (track: RecordedTrack, index: number) => {
    const ext = extensionFor(track.mimeType);
    const path = `${userId}/${crypto.randomUUID()}-${track.kind}-${index}.${ext}`;
    const { error } = await supabase.storage
      .from("podcastos-media")
      .upload(path, track.blob, { contentType: track.mimeType || "application/octet-stream", upsert: false });
    if (error) throw new Error(error.message);
    return path;
  };

  const save = async () => {
    if (!userId || tracks.length === 0) return;
    setPhase("saving");
    setProgress(8);
    try {
      const uploaded: Array<RecordedTrack & { path: string; duration: number | null }> = [];
      for (let i = 0; i < tracks.length; i += 1) {
        const t = tracks[i];
        const path = await upload(t, i);
        const duration = await readBlobDuration(t.blob, t.kind !== "mic");
        uploaded.push({ ...t, path, duration });
        setProgress(8 + Math.round(((i + 1) / tracks.length) * 70));
      }

      const mic = uploaded.find((t) => t.kind === "mic");
      const video = uploaded.find((t) => t.kind === "camera") ?? uploaded.find((t) => t.kind === "screen");
      const primary = video ?? mic!;
      const duration = mic?.duration ?? primary.duration ?? (elapsed > 0 ? Math.round(elapsed) : null);
      const ext = extensionFor(primary.mimeType);

      const { data: project, error } = await supabase
        .from("pos_projects")
        .insert({
          user_id: userId,
          brand_id: brandId || null,
          title: title.trim() || `Studio session ${new Date().toLocaleDateString()}`,
          status: "ready",
          transcript_status: "pending",
          duration,
          media_path: primary.path,
          media_name: `${title.trim() || "studio-session"}.${ext}`,
          media_size: primary.size,
          media_type: primary.mimeType,
          audio_path: mic?.path ?? primary.path,
          audio_name: mic ? `${title.trim() || "studio-session"}-mic.${extensionFor(mic.mimeType)}` : null,
          audio_size: mic?.size ?? null,
          audio_type: mic?.mimeType ?? null,
          guest_name: guestName.trim() || null,
          notes: "Recorded in PodcastOS Studio (browser multitrack).",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);

      setProgress(88);
      const { error: trackError } = await supabase.from("pos_tracks").insert(
        uploaded.map((t) => ({
          project_id: project.id,
          user_id: userId,
          kind: t.kind,
          label: KIND_LABEL[t.kind] ?? t.kind,
          storage_path: t.path,
          mime_type: t.mimeType,
          size_bytes: t.size,
          duration: t.duration,
        })),
      );
      if (trackError) throw new Error(trackError.message);

      setProgress(100);
      tracks.forEach((t) => URL.revokeObjectURL(t.url));
      toast({ title: "Session saved", description: `${uploaded.length} track(s) uploaded.` });
      navigate(`/podcastos/project/${project.id}${autopilot ? "?autopilot=1" : ""}`);
    } catch (e) {
      setPhase("review");
      toast({ title: "Save failed", description: (e as Error).message, variant: "destructive" });
    }
  };

  return (
    <PodcastOSGate>
      <Helmet>
        <title>Record a session | PodcastOS Studio</title>
        <meta
          name="description"
          content="Record multitrack podcast audio, camera, and screen share straight in the studio, then edit and publish."
        />
      </Helmet>
      <StudioShell>
        <h1 className="mb-2 font-heading text-heading-lg">Record a session</h1>
        <p className="mb-6 max-w-2xl text-sm text-muted-foreground">
          Capture microphone, camera, and screen share as separate tracks in your browser. When you stop, the session
          uploads into a new episode so you can transcribe, edit, and publish without leaving the studio.
        </p>

        {!supported && (
          <Card className="mb-6 border-destructive/50">
            <CardContent className="flex items-start gap-2 py-4 text-sm">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
              This browser cannot record. Use a recent Chrome, Edge, or Firefox on desktop.
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-6">
            <SoundCheckPanel
              sources={sources}
              micId={micId}
              camId={camId}
              disabled={phase !== "idle" && phase !== "review"}
            />
            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base">Studio</CardTitle>
                {live && (
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <Circle
                      className={`h-3 w-3 fill-destructive text-destructive ${phase === "recording" ? "animate-pulse" : ""}`}
                    />
                    {formatTime(elapsed)}
                    {phase === "paused" && " (paused)"}
                  </span>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="overflow-hidden rounded-md bg-black">
                    <video
                      ref={cameraPreview}
                      muted
                      playsInline
                      className="aspect-video w-full object-cover"
                      aria-label="Camera preview"
                    />
                  </div>
                  <div className="overflow-hidden rounded-md bg-black">
                    <video
                      ref={screenPreview}
                      muted
                      playsInline
                      className="aspect-video w-full object-contain"
                      aria-label="Screen share preview"
                    />
                  </div>
                </div>

                <div>
                  <Label className="mb-1 block text-xs text-muted-foreground">Mic level</Label>
                  <Progress value={Math.min(100, Math.round(level * 140))} />
                </div>

                <div className="flex flex-wrap gap-2">
                  {phase === "idle" && (
                    <Button onClick={arm} disabled={!supported}>
                      <Mic className="mr-2 h-4 w-4" /> Set up devices
                    </Button>
                  )}
                  {phase === "armed" && (
                    <Button onClick={begin}>
                      <Circle className="mr-2 h-3 w-3 fill-current" /> Start recording
                    </Button>
                  )}
                  {live && (
                    <>
                      <Button variant="outline" onClick={togglePause}>
                        {phase === "recording" ? (
                          <>
                            <Pause className="mr-2 h-4 w-4" /> Pause
                          </>
                        ) : (
                          <>
                            <Play className="mr-2 h-4 w-4" /> Resume
                          </>
                        )}
                      </Button>
                      <Button variant="destructive" onClick={finish}>
                        <Square className="mr-2 h-4 w-4" /> Stop and review
                      </Button>
                    </>
                  )}
                  {(phase === "armed" || live) && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        recorderRef.current?.release();
                        recorderRef.current = null;
                        setPhase("idle");
                        setElapsed(0);
                      }}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {tracks.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Recorded tracks</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {tracks.map((t) => (
                    <div key={t.kind} className="rounded-md border p-3">
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium">{KIND_LABEL[t.kind]}</span>
                        <span className="text-muted-foreground">{formatBytes(t.size)}</span>
                      </div>
                      {t.kind === "mic" ? (
                        <audio src={t.url} controls className="w-full" />
                      ) : (
                        <video src={t.url} controls className="max-h-64 w-full rounded bg-black" />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Sources</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(
                  [
                    { key: "mic" as const, label: "Microphone track", icon: Mic, hint: "Used for transcription" },
                    { key: "camera" as const, label: "Camera track", icon: Video, hint: "Webcam video plus mic" },
                    { key: "screen" as const, label: "Screen share track", icon: MonitorUp, hint: "Slides or demos" },
                  ]
                ).map(({ key, label, icon: Icon, hint }) => (
                  <div key={key} className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-2">
                      <Icon className="mt-0.5 h-4 w-4 text-primary" />
                      <div>
                        <Label htmlFor={`src-${key}`} className="text-sm font-medium">
                          {label}
                        </Label>
                        <p className="text-xs text-muted-foreground">{hint}</p>
                      </div>
                    </div>
                    <Switch
                      id={`src-${key}`}
                      checked={sources[key]}
                      disabled={phase !== "idle"}
                      onCheckedChange={(v) => setSources((s) => ({ ...s, [key]: v }))}
                    />
                  </div>
                ))}

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Microphone</Label>
                  <Select value={micId} onValueChange={setMicId} disabled={phase !== "idle"}>
                    <SelectTrigger>
                      <SelectValue placeholder="System default" />
                    </SelectTrigger>
                    <SelectContent>
                      {mics.map((d, i) => (
                        <SelectItem key={d.deviceId || i} value={d.deviceId}>
                          {d.label || `Microphone ${i + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">Camera</Label>
                  <Select value={camId} onValueChange={setCamId} disabled={phase !== "idle"}>
                    <SelectTrigger>
                      <SelectValue placeholder="System default" />
                    </SelectTrigger>
                    <SelectContent>
                      {cams.map((d, i) => (
                        <SelectItem key={d.deviceId || i} value={d.deviceId}>
                          {d.label || `Camera ${i + 1}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Episode details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rec-title">Episode title</Label>
                  <Input
                    id="rec-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Episode title"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rec-guest">Guest name</Label>
                  <Input
                    id="rec-guest"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Optional"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Brand profile</Label>
                  <Select value={brandId} onValueChange={setBrandId}>
                    <SelectTrigger>
                      <SelectValue placeholder="None" />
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
                <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
                  <div>
                    <Label htmlFor="rec-autopilot" className="text-sm font-medium">
                      Run autopilot after saving
                    </Label>
                    <p className="text-xs text-muted-foreground">Transcribe and draft show notes automatically.</p>
                  </div>
                  <Switch id="rec-autopilot" checked={autopilot} onCheckedChange={setAutopilot} />
                </div>

                {phase === "saving" && <Progress value={progress} />}

                <div className="flex gap-2">
                  <Button className="flex-1" disabled={tracks.length === 0 || phase === "saving"} onClick={save}>
                    {phase === "saving" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save as episode
                  </Button>
                  <Button variant="outline" disabled={tracks.length === 0 || phase === "saving"} onClick={discard}>
                    Discard
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </StudioShell>
    </PodcastOSGate>
  );
}
