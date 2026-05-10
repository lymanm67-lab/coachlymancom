import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Monitor, Square, Circle, Loader2 } from "lucide-react";
import { toast } from "sonner";

type Mode = "webcam" | "screen";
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
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number>(0);
  const tickRef = useRef<number | null>(null);

  const [mode, setMode] = useState<Mode>("webcam");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => () => stopStream(), []);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const startStream = async () => {
    stopStream();
    try {
      const stream =
        mode === "webcam"
          ? await navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720 }, audio: true })
          : await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
      streamRef.current = stream;
      if (videoRef.current) {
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
    // Prefer MP4 (Safari, Edge) for cross-platform inline playback; fall back to WebM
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
        const durationSec = Math.round((Date.now() - startedAtRef.current) / 1000);
        const thumbnailBlob = await captureThumbnail(blob);
        onComplete({ blob, thumbnailBlob, durationSec });
      } catch (err: any) {
        toast.error(err.message || "Could not finalize recording");
      } finally {
        setBusy(false);
      }
    };

    startedAtRef.current = Date.now();
    rec.start(1000);
    setRecording(true);
    setElapsed(0);
    tickRef.current = window.setInterval(() => {
      const e = Math.round((Date.now() - startedAtRef.current) / 1000);
      setElapsed(e);
      if (e >= MAX_SECONDS) stop();
    }, 500);
  };

  const stop = () => {
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    setRecording(false);
    if (tickRef.current) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  };

  const mm = Math.floor(elapsed / 60).toString().padStart(2, "0");
  const ss = (elapsed % 60).toString().padStart(2, "0");

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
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
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
        <video ref={videoRef} className="h-full w-full object-cover" playsInline />
        {!streamRef.current && !recording && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Click Preview to enable {mode === "webcam" ? "camera" : "screen sharing"}
          </div>
        )}
        {recording && (
          <div className="absolute top-3 left-3 flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1 text-xs font-semibold text-white">
            <Circle className="w-2 h-2 fill-white animate-pulse" /> REC {mm}:{ss}
          </div>
        )}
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
          <Button type="button" onClick={stop} variant="destructive">
            <Square className="w-4 h-4 mr-2" /> Stop ({mm}:{ss} / 05:00)
          </Button>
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
