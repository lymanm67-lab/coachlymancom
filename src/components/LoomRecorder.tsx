import { useCallback, useEffect, useRef, useState } from "react";
import {
  Video,
  Square,
  Download,
  RotateCcw,
  Mic,
  MicOff,
  Loader2,
  Library,
  Trash2,
  Play,
  Pencil,
  X,
} from "lucide-react";
import {
  PitchloopRecord,
  deleteRecording,
  listRecordings,
  renameRecording,
  saveRecording,
} from "@/lib/pitchloopStore";

/**
 * Pitchloop recorder — composites screen + webcam bubble onto a canvas so
 * the face is baked into the recording, then saves to a local IndexedDB library.
 */
export default function LoomRecorder() {
  const screenVideoRef = useRef<HTMLVideoElement>(null);
  const camVideoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const posRef = useRef({ x: 16, y: 16 }); // in container display px
  const dragRef = useRef({ dx: 0, dy: 0, dragging: false });

  const [status, setStatus] = useState<"idle" | "starting" | "recording" | "done">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [micOn, setMicOn] = useState(true);
  const [pos, setPos] = useState({ x: 16, y: 16 });
  const [error, setError] = useState<string | null>(null);
  const [camStream, setCamStream] = useState<MediaStream | null>(null);

  // Library
  const [library, setLibrary] = useState<PitchloopRecord[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");

  const refreshLibrary = useCallback(async () => {
    try {
      setLibrary(await listRecordings());
    } catch (e) {
      console.error("Load library failed", e);
    }
  }, []);
  useEffect(() => {
    refreshLibrary();
  }, [refreshLibrary]);

  // Attach cam preview
  useEffect(() => {
    if (camVideoRef.current && camStream) {
      camVideoRef.current.srcObject = camStream;
      camVideoRef.current.play().catch(() => {});
    }
  }, [camStream, status]);

  // Timer
  useEffect(() => {
    if (status !== "recording") return;
    const id = setInterval(
      () => setElapsed(Math.floor((Date.now() - startTimeRef.current) / 1000)),
      250,
    );
    return () => clearInterval(id);
  }, [status]);

  const cleanupStreams = () => {
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current = null;
    camStreamRef.current = null;
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
  };

  const start = async () => {
    setError(null);
    setStatus("starting");

    // Webcam FIRST (inside the user-gesture)
    let cam: MediaStream | null = null;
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
          : "Could not access your camera — recording without the face bubble.",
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

      // Attach screen to hidden <video> for canvas sampling
      const screenEl = screenVideoRef.current!;
      screenEl.srcObject = screen;
      await screenEl.play().catch(() => {});

      // Attach cam to its <video>
      if (cam && camVideoRef.current) {
        camVideoRef.current.srcObject = cam;
        await camVideoRef.current.play().catch(() => {});
      }

      // Set canvas to the screen's natural size
      const settings = screen.getVideoTracks()[0].getSettings();
      const cw = settings.width || screenEl.videoWidth || 1280;
      const ch = settings.height || screenEl.videoHeight || 720;
      const canvas = canvasRef.current!;
      canvas.width = cw;
      canvas.height = ch;
      const ctx = canvas.getContext("2d")!;

      const draw = () => {
        try {
          ctx.fillStyle = "#000";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          if (screenEl.readyState >= 2) {
            ctx.drawImage(screenEl, 0, 0, canvas.width, canvas.height);
          }
          // Composite webcam bubble
          if (cam && camVideoRef.current && camVideoRef.current.readyState >= 2) {
            const container = containerRef.current!;
            const rect = container.getBoundingClientRect();
            const bubbleDisplay = 128;
            // Scale bubble + position from display px to canvas px
            const scale = canvas.width / rect.width;
            const r = (bubbleDisplay * scale) / 2;
            const cx = posRef.current.x * scale + r;
            const cy = posRef.current.y * scale + r;

            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();
            // mirror horizontally
            ctx.translate(cx + r, cy - r);
            ctx.scale(-1, 1);
            ctx.drawImage(camVideoRef.current, 0, 0, r * 2, r * 2);
            ctx.restore();

            // white ring
            ctx.lineWidth = Math.max(4, r * 0.06);
            ctx.strokeStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.stroke();
          }
        } catch (e) {
          // ignore frame draw errors
        }
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      // Build recording stream from canvas + audio
      const canvasStream = canvas.captureStream(30);
      const combined = new MediaStream();
      canvasStream.getVideoTracks().forEach((t) => combined.addTrack(t));
      if (cam && micOn) cam.getAudioTracks().forEach((t) => combined.addTrack(t));
      else screen.getAudioTracks().forEach((t) => combined.addTrack(t));

      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
        ? "video/webm;codecs=vp9,opus"
        : "video/webm";

      const rec = new MediaRecorder(combined, { mimeType: mime, videoBitsPerSecond: 4_000_000 });
      chunksRef.current = [];
      rec.ondataavailable = (e) => e.data.size && chunksRef.current.push(e.data);
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setStatus("done");
        const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
        cleanupStreams();
        // Auto-save to library
        try {
          await saveRecording({
            id: crypto.randomUUID(),
            name: `Recording ${new Date().toLocaleString()}`,
            createdAt: Date.now(),
            durationSec: duration,
            size: blob.size,
            mime: "video/webm",
            blob,
          });
          await refreshLibrary();
        } catch (e) {
          console.error("Save to library failed", e);
        }
      };
      rec.start(250);
      recorderRef.current = rec;

      screen.getVideoTracks()[0].addEventListener("ended", () => {
        if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      });

      startTimeRef.current = Date.now();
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

  // Bubble drag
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
    posRef.current = { x, y };
    setPos({ x, y });
  };
  const onPointerUp = (e: React.PointerEvent) => {
    dragRef.current.dragging = false;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  // Library actions
  const playFromLibrary = (rec: PitchloopRecord) => {
    if (playingUrl) URL.revokeObjectURL(playingUrl);
    setPlayingUrl(URL.createObjectURL(rec.blob));
  };
  const downloadRecord = (rec: PitchloopRecord) => {
    const url = URL.createObjectURL(rec.blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${rec.name.replace(/[^a-z0-9-_]+/gi, "_")}.webm`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const removeRecord = async (id: string) => {
    if (!confirm("Delete this recording? This cannot be undone.")) return;
    await deleteRecording(id);
    await refreshLibrary();
  };
  const submitRename = async (id: string) => {
    const name = renameValue.trim();
    if (name) await renameRecording(id, name);
    setRenamingId(null);
    setRenameValue("");
    await refreshLibrary();
  };

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");
  const fmtSize = (b: number) =>
    b > 1_048_576 ? `${(b / 1_048_576).toFixed(1)} MB` : `${Math.round(b / 1024)} KB`;
  const fmtDur = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  return (
    <div className="w-full">
      {/* Hidden canvas — used as the composite recording source */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Stage */}
      <div
        ref={containerRef}
        className="relative w-full aspect-video bg-slate-950 rounded-2xl overflow-hidden ring-1 ring-slate-200 shadow-2xl shadow-indigo-100"
      >
        <video
          ref={screenVideoRef}
          autoPlay
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-contain bg-black"
        />

        {videoUrl && status === "done" && (
          <video
            src={videoUrl}
            controls
            autoPlay
            className="absolute inset-0 w-full h-full bg-black"
          />
        )}

        {status === "idle" && !videoUrl && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 p-8">
            <div className="h-16 w-16 rounded-full bg-indigo-500/10 flex items-center justify-center mb-4">
              <Video className="h-7 w-7 text-indigo-300" />
            </div>
            <p className="text-lg font-medium text-slate-200">Ready when you are</p>
            <p className="text-sm mt-1">
              Click Record. Pick a tab, window, or screen. Your face will be baked into the video.
            </p>
          </div>
        )}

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
            >
              {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              {micOn ? "Mic on" : "Mic off"}
            </button>
            <button
              onClick={() => setLibraryOpen((v) => !v)}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-full border border-slate-200"
            >
              <Library className="h-4 w-4" />
              Library {library.length > 0 && `(${library.length})`}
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
              download={`pitchloop-${Date.now()}.webm`}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-indigo-200 transition"
            >
              <Download className="h-4 w-4" /> Download .webm
            </a>
            <button
              onClick={() => {
                setLibraryOpen(true);
                reset();
              }}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-full border border-slate-200"
            >
              <Library className="h-4 w-4" /> Open library
            </button>
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 bg-white hover:bg-slate-50 text-slate-700 px-4 py-3 rounded-full border border-slate-200"
            >
              <RotateCcw className="h-4 w-4" /> Record again
            </button>
          </>
        )}
      </div>

      {error && <p className="mt-4 text-center text-sm text-red-600">{error}</p>}

      {/* Library panel */}
      {libraryOpen && (
        <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-2">
              <Library className="h-4 w-4 text-indigo-600" /> Your recordings
              <span className="text-xs font-normal text-slate-500">
                ({library.length}) — stored locally in this browser
              </span>
            </h3>
            <button
              onClick={() => setLibraryOpen(false)}
              className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
              aria-label="Close library"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {library.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No recordings yet. Hit Record above to make your first one.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {library.map((rec) => (
                <li key={rec.id} className="px-5 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    {renamingId === rec.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          submitRename(rec.id);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          autoFocus
                          value={renameValue}
                          onChange={(e) => setRenameValue(e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-indigo-300 rounded outline-none focus:ring-2 focus:ring-indigo-200"
                        />
                        <button
                          type="submit"
                          className="text-xs px-2 py-1 bg-indigo-600 text-white rounded"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setRenamingId(null)}
                          className="text-xs px-2 py-1 text-slate-500"
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-900 truncate">{rec.name}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(rec.createdAt).toLocaleString()} · {fmtDur(rec.durationSec)} ·{" "}
                          {fmtSize(rec.size)}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => playFromLibrary(rec)}
                      className="p-2 rounded-full hover:bg-slate-100 text-slate-700"
                      aria-label="Play"
                      title="Play"
                    >
                      <Play className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => downloadRecord(rec)}
                      className="p-2 rounded-full hover:bg-slate-100 text-slate-700"
                      aria-label="Download"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setRenamingId(rec.id);
                        setRenameValue(rec.name);
                      }}
                      className="p-2 rounded-full hover:bg-slate-100 text-slate-700"
                      aria-label="Rename"
                      title="Rename"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => removeRecord(rec.id)}
                      className="p-2 rounded-full hover:bg-red-50 text-red-600"
                      aria-label="Delete"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {playingUrl && (
            <div className="border-t border-slate-100 p-5 bg-slate-50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-medium text-slate-600">Now playing</p>
                <button
                  onClick={() => {
                    URL.revokeObjectURL(playingUrl);
                    setPlayingUrl(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-900 inline-flex items-center gap-1"
                >
                  <X className="h-3 w-3" /> Close
                </button>
              </div>
              <video
                key={playingUrl}
                src={playingUrl}
                controls
                autoPlay
                className="w-full rounded-lg bg-black aspect-video"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
