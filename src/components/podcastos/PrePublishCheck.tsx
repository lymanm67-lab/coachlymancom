import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Loader2, Volume2 } from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { formatBytes, formatTime } from "@/lib/podcastos";

interface Props {
  /** Storage path inside the private podcastos-media bucket. */
  path: string;
  kind: "audio" | "video";
}

interface Meta {
  url: string;
  size: number | null;
  contentType: string | null;
  duration: number | null;
}

const MIME_BY_EXT: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  mp4: "video/mp4",
  wav: "audio/wav",
  webm: "video/webm",
  mov: "video/quicktime",
};

function declaredType(path: string, headerType: string | null) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? headerType ?? "unknown";
}

export default function PrePublishCheck({ path, kind }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<Meta | null>(null);
  const [peak, setPeak] = useState(0);
  const [heardSound, setHeardSound] = useState(false);

  const mediaRef = useRef<HTMLMediaElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);

  // Reset whenever the selected file changes.
  useEffect(() => {
    setMeta(null);
    setError(null);
    setPeak(0);
    setHeardSound(false);
  }, [path]);

  useEffect(
    () => () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      void ctxRef.current?.close().catch(() => undefined);
    },
    [],
  );

  const runCheck = async () => {
    if (!path) return;
    setLoading(true);
    setError(null);
    setMeta(null);
    setPeak(0);
    setHeardSound(false);
    try {
      const { data, error: signErr } = await supabase.storage
        .from("podcastos-media")
        .createSignedUrl(path, 60 * 60);
      if (signErr || !data?.signedUrl) throw signErr ?? new Error("Could not read that file from storage");

      let size: number | null = null;
      let contentType: string | null = null;
      try {
        const head = await fetch(data.signedUrl, { method: "HEAD" });
        if (!head.ok) throw new Error(`Storage returned ${head.status}`);
        const len = head.headers.get("content-length");
        size = len ? Number(len) : null;
        contentType = head.headers.get("content-type");
      } catch {
        // Some setups block HEAD; the media element load below is the real test.
      }

      const duration = await new Promise<number | null>((resolve) => {
        const el = document.createElement(kind === "video" ? "video" : "audio");
        el.preload = "metadata";
        el.onloadedmetadata = () =>
          resolve(Number.isFinite(el.duration) && el.duration > 0 ? el.duration : null);
        el.onerror = () => resolve(null);
        el.src = data.signedUrl;
      });

      setMeta({ url: data.signedUrl, size, contentType, duration });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Check failed");
    } finally {
      setLoading(false);
    }
  };

  /** Watches real output levels while previewing so silent files are obvious. */
  const attachMeter = () => {
    const el = mediaRef.current;
    if (!el || analyserRef.current) return;
    try {
      const ctx = new AudioContext();
      const src = ctx.createMediaElementSource(el as HTMLMediaElement & EventTarget);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      src.connect(ctx.destination);
      ctxRef.current = ctx;
      analyserRef.current = analyser;

      const buf = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteTimeDomainData(buf);
        let p = 0;
        for (const v of buf) p = Math.max(p, Math.abs(v - 128) / 128);
        setPeak(p);
        if (p > 0.02) setHeardSound(true);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Metering is a bonus; playback still works without it.
    }
  };

  const declared = meta ? declaredType(path, meta.contentType) : null;
  const typeMismatch =
    meta?.contentType && declared && declared !== "unknown" && meta.contentType !== declared;
  const tooShort = meta?.duration != null && meta.duration < 120;

  return (
    <div className="rounded-md border bg-muted/30 p-3 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-medium">Test before you publish</p>
        <Button size="sm" variant="outline" onClick={runCheck} disabled={loading || !path}>
          {loading ? <Loader2 className="mr-1 h-3 w-3 animate-spin" /> : <Volume2 className="mr-1 h-3 w-3" />}
          {loading ? "Checking" : "Run check and preview"}
        </Button>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Confirms the file exists, reports its length and type, and lets you listen or watch it here first.
      </p>

      {error && (
        <p className="mt-3 flex items-center gap-2 text-xs text-destructive">
          <AlertTriangle className="h-3 w-3" /> {error}
        </p>
      )}

      {meta && (
        <div className="mt-3 space-y-3">
          <ul className="space-y-1 text-xs">
            <li className="flex items-center gap-2">
              <Check className="h-3 w-3 text-primary" /> File found in storage
              {meta.size ? ` (${formatBytes(meta.size)})` : ""}
            </li>
            <li className="flex items-center gap-2">
              {meta.duration ? (
                <>
                  <Check className="h-3 w-3 text-primary" /> Length {formatTime(meta.duration)}
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3 w-3 text-destructive" /> Length could not be read, the file may be
                  damaged or still rendering
                </>
              )}
            </li>
            <li className="flex items-center gap-2">
              {typeMismatch ? (
                <>
                  <AlertTriangle className="h-3 w-3 text-destructive" /> Type looks off: stored as {meta.contentType},
                  the feed will declare {declared}
                </>
              ) : (
                <>
                  <Check className="h-3 w-3 text-primary" /> Feed will declare {declared}
                </>
              )}
            </li>
            {tooShort && (
              <li className="flex items-center gap-2">
                <AlertTriangle className="h-3 w-3 text-destructive" /> Under two minutes, make sure this is the full
                episode and not a clip
              </li>
            )}
            <li className="flex items-center gap-2">
              {heardSound ? (
                <>
                  <Check className="h-3 w-3 text-primary" /> Sound confirmed while playing
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3 w-3 text-muted-foreground" /> Press play below to confirm you hear audio
                </>
              )}
            </li>
          </ul>

          {kind === "video" ? (
            <video
              ref={(el) => (mediaRef.current = el)}
              src={meta.url}
              crossOrigin="anonymous"
              controls
              onPlay={attachMeter}
              className="w-full max-w-md rounded-md bg-black"
            />
          ) : (
            <audio
              ref={(el) => (mediaRef.current = el)}
              src={meta.url}
              crossOrigin="anonymous"
              controls
              onPlay={attachMeter}
              className="w-full"
            />
          )}

          <div className="h-2 w-full overflow-hidden rounded bg-muted">
            <div
              className="h-full bg-primary transition-[width] duration-75"
              style={{ width: `${Math.min(100, Math.round(peak * 140))}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
