import { useEffect, useRef, useState } from "react";
import { Video, Square, Download, RotateCcw, Mic, MicOff, Loader2 } from "lucide-react";

/**
 * LoomRecorder — one-button screen recorder with a draggable circular webcam bubble.
 * - Click Record: prompts for screen share + mic, starts capturing.
 * - Webcam shows in a circular bubble (draggable inside the preview).
 * - Click Stop: previews the recording with a Download .webm button.
 */
export default function LoomRecorder() {
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const camVideoRef = useRef<HTMLVideoElement>(null);
  const previewRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const dragRef = useRef({ dx: 0, dy: 0, dragging: false });

  const [status, setStatus] = useState<"idle" | "starting" | "recording" | "done">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [pos, setPos] = useState({ x: 16, y: 16 });
  const [error, setError] = useState<string | null>(null);
  const [camStream, setCamStream] = useState<MediaStream | null>(null);

  // Attach cam stream to the <video> whenever it becomes available or the element mounts
  useEffect(() => {
    if (camVideoRef.current && camStream) {
      camVideoRef.current.srcObject = camStream;
      camVideoRef.current.play().catch(() => {});
    }
  }, [camStream, status]);

  // timer
  useEffect(() => {
    if (status !== "recording") return;
    const start = Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 250);
    return () => clearInterval(id);
  }, [status]);

  const cleanupStreams = () => {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    camStreamRef.current = null;
  };

  const start = async () => {
    setError(null);
    setStatus("starting");
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });
      let cam: MediaStream | null = null;
      try {
        cam = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 320, facingMode: "user" },
          audio: micOn,
        });
    setError(null);
    setStatus("starting");
    let cam: MediaStream | null = null;
    // Acquire webcam FIRST (inside the user-gesture context) so the bubble works.
    try {
      cam = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 480 }, facingMode: "user" },
        audio: micOn,
      });
    } catch (e: any) {
      console.warn("Webcam unavailable:", e);
      setError(
        e?.name === "NotAllowedError"
          ? "Camera blocked. Allow camera access in your browser to see your face in the bubble."
          : "Could not access your camera — recording without the face bubble."
      );
    }

    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 30 },
        audio: true,
      });

      screenStreamRef.current = screen;
      camStreamRef.current = cam;
      setCamStream(cam);

      if (screenVideoRef.current) {
        screenVideoRef.current.srcObject = screen;
        screenVideoRef.current.play().catch(() => {});
      }

      // combine: screen video + (mic from cam if available, else screen audio)
      const combined = new MediaStream();
      screen.getVideoTracks().forEach((t) => combined.addTrack(t));
      if (cam && micOn) cam.getAudioTracks().forEach((t) => combined.addTrack(t));
      else screen.getAudioTracks().forEach((t) => combined.addTrack(t));

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";

      // combine: screen video + (mic from cam if available, else screen audio)
      const combined = new MediaStream();
      screen.getVideoTracks().forEach((t) => combined.addTrack(t));
      if (cam && micOn) cam.getAudioTracks().forEach((t) => combined.addTrack(t));
      else screen.getAudioTracks().forEach((t) => combined.addTrack(t));

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";
      const rec = new MediaRecorder(combined, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        setVideoUrl(URL.createObjectURL(blob));
        setStatus("done");
        cleanupStreams();
      };
      rec.start(250);
      recorderRef.current = rec;

      // user stopped sharing from browser UI
      screen.getVideoTracks()[0].addEventListener("ended", () => {
        if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      });

      setElapsed(0);
      setStatus("recording");
    } catch (e: any) {
      setError(e?.message || "Could not start recording");
      setStatus("idle");
      cleanupStreams();
    }
  };

  const stop = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  const reset = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoUrl(null);
    setElapsed(0);
    setStatus("idle");
  };

  // drag the webcam bubble inside the preview frame
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    dragRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y, dragging: true };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.dragging || !containerRef.current) return;
    const r = containerRef.current.getBoundingClientRect();
    const size = 128;
    const x = Math.max(0, Math.min(r.width - size, e.clientX - dragRef.current.dx));
    const y = Math.max(0, Math.min(r.height - size, e.clientY - dragRef.current.dy));
    setPos({ x, y });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    dragRef.current.dragging = false;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <div className="w-full">
      {/* Preview / Stage */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden ring-1 ring-slate-200 shadow-2xl shadow-indigo-100"
      >
        {/* Screen capture */}
        <video
          ref={screenVideoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-contain bg-black"
        />

        {/* Final preview after stop */}
        {videoUrl && status === "done" && (
          <video
            ref={previewRef}
            src={videoUrl}
            controls
            autoPlay
            className="absolute inset-0 w-full h-full bg-black"
          />
        )}

        {/* Empty state */}
        {status === "idle" && !videoUrl && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 p-8">
            <div className="h-16 w-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
              <Video className="h-7 w-7 text-indigo-300" />
            </div>
            <p className="text-lg font-medium text-slate-200">Ready when you are</p>
            <p className="text-sm mt-1">Click Record. Pick a tab, window, or screen. We will pop your face in a circle.</p>
          </div>
        )}

        {/* Webcam bubble */}
        {(status === "recording" || status === "starting") && (
          <div
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            style={{ left: pos.x, top: pos.y, width: 128, height: 128 }}
            className="absolute touch-none cursor-grab active:cursor-grabbing rounded-full overflow-hidden ring-4 ring-white shadow-2xl bg-black"
          >
            <video
              ref={camVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1] pointer-events-none"
            />
          </div>
        )}

        {/* REC badge */}
        {status === "recording" && (
          <div className="absolute top-3 right-3 flex items-center gap-2 bg-red-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
            REC {mm}:{ss}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {status === "idle" && (
          <>
            <button
              onClick={start}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-indigo-200 transition"
            >
              <span className="h-3 w-3 rounded-full bg-red-500" />
              Record
            </button>
            <button
              onClick={() => setMicOn((v) => !v)}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-full border border-slate-200"
              aria-label="Toggle mic"
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {micOn ? "Mic on" : "Mic off"}
            </button>
          </>
        )}

        {status === "starting" && (
          <div className="inline-flex items-center gap-2 text-slate-600">
            <Loader2 className="h-4 w-4 animate-spin" /> Pick a screen to share…
          </div>
        )}

        {status === "recording" && (
          <button
            onClick={stop}
            className="inline-flex items-center gap-2 bg-slate-900 hover:bg-black text-white font-semibold px-6 py-3 rounded-full shadow-lg transition"
          >
            <Square className="h-4 w-4 fill-current" /> Stop
          </button>
        )}

        {status === "done" && videoUrl && (
          <>
            <a
              href={videoUrl}
              download={`loom-${Date.now()}.webm`}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-indigo-200 transition"
            >
              <Download className="h-4 w-4" /> Download .webm
            </a>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-full border border-slate-200"
            >
              <RotateCcw className="h-4 w-4" /> Record again
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="mt-4 text-center text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
