import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Monitor, Square, Circle, Loader2, Pause, Play, Layers } from "lucide-react";
import { toast } from "sonner";

type Mode = "webcam" | "screen" | "screen+cam";
const MAX_SECONDS = 300; // 5 min

export interface RecorderResult {
  blob: Blob;
  thumbnailBlob: Blob;
  durationSec: number;
}

interface Props {
  onComplete: (result: RecorderResult) => void;
  disabled?: boolean;
}

export const Recorder = ({ onComplete, disabled }: Props) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const camVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const compositeStreamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const compositeRafRef = useRef<number | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const accumulatedRef = useRef<number>(0); // ms accumulated across pauses
  const pauseStartRef = useRef<number>(0);
  const tickRef = useRef<number | null>(null);

  const [mode, setMode] = useState<Mode>("webcam");
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => stopStream(), []);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    compositeStreamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    camStreamRef.current = null;
    screenStreamRef.current = null;
    compositeStreamRef.current = null;
    if (compositeRafRef.current) {
      cancelAnimationFrame(compositeRafRef.current);
      compositeRafRef.current = null;
    }
    if (videoRef.current) videoRef.current.srcObject = null;
    if (camVideoRef.current) camVideoRef.current.srcObject = null;
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const buildCompositeStream = async (): Promise<MediaStream> => {
    const screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 } as any, audio: true });
    const cam = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 }, audio: true });
    screenStreamRef.current = screen;
    camStreamRef.current = cam;

    const screenVideo = document.createElement("video");
    screenVideo.srcObject = screen;
    screenVideo.muted = true;
    screenVideo.playsInline = true;
    await screenVideo.play();

    const camVideo = document.createElement("video");
    camVideo.srcObject = cam;
    camVideo.muted = true;
    camVideo.playsInline = true;
    await camVideo.play();

    const settings = screen.getVideoTracks()[0].getSettings();
    const w = settings.width || 1280;
    const h = settings.height || 720;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvasRef.current = canvas;
    const ctx = canvas.getContext("2d")!;

    const draw = () => {
      ctx.drawImage(screenVideo, 0, 0, w, h);
      // Cam bubble: bottom-right, circular, ~22% of width capped 360px
      const bubble = Math.min(360, Math.round(w * 0.22));
      const margin = Math.round(w * 0.02);
      const cx = w - margin - bubble / 2;
      const cy = h - margin - bubble / 2;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, bubble / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 24;
      ctx.fillStyle = "#000";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.clip();
      // cover-fit cam (assume 4:3)
      const cAspect = (camVideo.videoWidth || 4) / (camVideo.videoHeight || 3);
      let cw = bubble, ch = bubble;
      if (cAspect > 1) { cw = bubble * cAspect; }
      else { ch = bubble / cAspect; }
      ctx.drawImage(camVideo, cx - cw / 2, cy - ch / 2, cw, ch);
      ctx.restore();
      // ring
      ctx.beginPath();
      ctx.arc(cx, cy, bubble / 2, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(3, bubble * 0.02);
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.stroke();
      compositeRafRef.current = requestAnimationFrame(draw);
    };
    draw();

    const canvasStream = (canvas as any).captureStream(30) as MediaStream;
    // Mix audio: cam mic + screen audio (if present)
    const ac = new AudioContext();
    const dest = ac.createMediaStreamDestination();
    const camAudio = cam.getAudioTracks();
    if (camAudio.length) ac.createMediaStreamSource(new MediaStream([camAudio[0]])).connect(dest);
    const scrAudio = screen.getAudioTracks();
    if (scrAudio.length) ac.createMediaStreamSource(new MediaStream([scrAudio[0]])).connect(dest);

    const composite = new MediaStream([
      canvasStream.getVideoTracks()[0],
      ...dest.stream.getAudioTracks(),
    ]);
    compositeStreamRef.current = composite;

    // If user stops sharing screen via browser UI, stop everything
    screen.getVideoTracks()[0].addEventListener("ended", () => {
      if (recorderRef.current && recorderRef.current.state !== "inactive") stop();
      else stopStream();
    });

    // also bind cam preview overlay
    if (camVideoRef.current) {
      camVideoRef.current.srcObject = cam;
      camVideoRef.current.muted = true;
      await camVideoRef.current.play().catch(() => {});
    }
    return composite;
  };

  const startStream = async () => {
    stopStream();
    try {
      let stream: MediaStream;
      if (mode === "webcam") {
        stream = await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: true });
      } else if (mode === "screen") {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      } else {
        stream = await buildCompositeStream();
      }
      streamRef.current = stream;
      if (videoRef.current) {
        // For composite mode, preview the canvas via the composite stream
        videoRef.current.srcObject = stream;
        videoRef.current.muted = true;
        await videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      toast.error(err.message || "Could not access camera or screen");
    }
  };

  const start = async () => {
    if (!streamRef.current) await startStream();
    if (!streamRef.current) return;

    chunksRef.current = [];
    const candidates = [
      "video/mp4;codecs=h264,aac",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm",
    ];
    const mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || "video/webm";
    const rec = new MediaRecorder(streamRef.current, { mimeType: mime, videoBitsPerSecond: 2_500_000 });
    recorderRef.current = rec;

    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    rec.onstop = async () => {
      setBusy(true);
      try {
        const blob = new Blob(chunksRef.current, { type: mime });
        const totalMs = accumulatedRef.current + (Date.now() - startedAtRef.current);
        const durationSec = Math.round(totalMs / 1000);
        const thumbnailBlob = await captureThumbnail(blob);
        onComplete({ blob, thumbnailBlob, durationSec });
      } catch (err: any) {
        toast.error(err.message || "Could not finalize recording");
      } finally {
        setBusy(false);
      }
    };

    accumulatedRef.current = 0;
    startedAtRef.current = Date.now();
    rec.start(1000);
    setRecording(true);
    setPaused(false);
    setElapsed(0);
    tickRef.current = window.setInterval(() => {
      if (paused) return;
      const totalMs = accumulatedRef.current + (Date.now() - startedAtRef.current);
      const e = Math.round(totalMs / 1000);
      setElapsed(e);
      if (e >= MAX_SECONDS) stop();
    }, 500);
  };

  const togglePause = () => {
    const rec = recorderRef.current;
    if (!rec || rec.state === "inactive") return;
    if (rec.state === "recording") {
      rec.pause();
      pauseStartRef.current = Date.now();
      accumulatedRef.current += Date.now() - startedAtRef.current;
      setPaused(true);
    } else if (rec.state === "paused") {
      rec.resume();
      startedAtRef.current = Date.now();
      setPaused(false);
    }
  };

  const stop = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
    setPaused(false);
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const mm = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const ss = (elapsed % 60).toString().padStart(2, "0");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant={mode === "webcam" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("webcam"); stopStream(); }}
          disabled={recording || disabled}
        >
          <Camera className="w-4 h-4 mr-2" /> Webcam
        </Button>
        <Button
          type="button"
          variant={mode === "screen" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("screen"); stopStream(); }}
          disabled={recording || disabled}
        >
          <Monitor className="w-4 h-4 mr-2" /> Screen
        </Button>
        <Button
          type="button"
          variant={mode === "screen+cam" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("screen+cam"); stopStream(); }}
          disabled={recording || disabled}
        >
          <Layers className="w-4 h-4 mr-2" /> Screen + Cam
        </Button>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline />
        {!streamRef.current && !recording && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground text-center px-4">
            Click Preview to enable {mode === "webcam" ? "camera" : mode === "screen" ? "screen sharing" : "screen + camera bubble"}
          </div>
        )}
        {recording && (
          <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold text-white">
            <Circle className={`w-2 h-2 fill-white ${paused ? "" : "animate-pulse"}`} /> {paused ? "PAUSED" : "REC"} {mm}:{ss}
          </div>
        )}
        {/* Hidden cam preview element kept around for composite mode */}
        <video ref={camVideoRef} className="hidden" playsInline />
      </div>

      <div className="flex flex-wrap gap-2">
        {!recording ? (
          <>
            <Button type="button" variant="outline" onClick={startStream} disabled={busy || disabled}>
              Preview
            </Button>
            <Button type="button" onClick={start} disabled={busy || disabled} className="bg-red-600 hover:bg-red-700 text-white">
              {busy ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Circle className="w-4 h-4 mr-2 fill-white" />}
              Start Recording
            </Button>
          </>
        ) : (
          <>
            <Button type="button" onClick={togglePause} variant="outline">
              {paused ? <><Play className="w-4 h-4 mr-2" /> Resume</> : <><Pause className="w-4 h-4 mr-2" /> Pause</>}
            </Button>
            <Button type="button" onClick={stop} variant="destructive">
              <Square className="w-4 h-4 mr-2" /> Stop ({mm}:{ss} / 05:00)
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

async function captureThumbnail(videoBlob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(videoBlob);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.src = url;
    video.onloadeddata = () => {
      try {
        video.currentTime = Math.min(0.5, (video.duration || 1) / 2);
      } catch { /* ignore */ }
    };
    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth || 1280;
      canvas.height = video.videoHeight || 720;
      const ctx = canvas.getContext("2d");
      if (!ctx) { reject(new Error("canvas")); URL.revokeObjectURL(url); return; }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (b) => {
          URL.revokeObjectURL(url);
          if (b) resolve(b);
          else reject(new Error("toBlob failed"));
        },
        "image/jpeg",
        0.85
      );
    };
    video.onerror = () => { URL.revokeObjectURL(url); reject(new Error("video load failed")); };
  });
}
