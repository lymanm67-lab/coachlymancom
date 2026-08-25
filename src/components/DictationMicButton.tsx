import { useRef, useState } from "react";
import { Mic, Square, Loader2, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type Intensity = "off" | "light" | "strong";

interface DictationMicButtonProps {
  /** Called with the final transcribed text; parent decides how to merge it into the field. */
  onText: (text: string) => void;
  /** Called with live partial transcript while transcribing (optional). */
  onPartial?: (text: string) => void;
  className?: string;
  size?: "sm" | "icon";
}

const LANGUAGES = [
  { id: "", label: "Auto-detect" },
  { id: "en", label: "English" },
  { id: "es", label: "Spanish" },
  { id: "fr", label: "French" },
  { id: "de", label: "German" },
  { id: "pt", label: "Portuguese" },
  { id: "it", label: "Italian" },
];

const LS_INTENSITY = "dictate_intensity";
const LS_LANGUAGE = "dictate_language";

/**
 * One-tap voice dictation: record a short clip, stream the transcription live,
 * optional AI cleanup (Off / Light / Strong), append the final text.
 * Self-contained MediaRecorder segment (no timeslice) so every blob is decodable.
 */
export function DictationMicButton({ onText, onPartial, className, size = "icon" }: DictationMicButtonProps) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [intensity, setIntensity] = useState<Intensity>(
    () => (localStorage.getItem(LS_INTENSITY) as Intensity) || "strong"
  );
  const [language, setLanguage] = useState(() => localStorage.getItem(LS_LANGUAGE) || "");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const saveIntensity = (v: Intensity) => {
    setIntensity(v);
    localStorage.setItem(LS_INTENSITY, v);
  };
  const saveLanguage = (v: string) => {
    setLanguage(v);
    localStorage.setItem(LS_LANGUAGE, v);
  };

  const transcribe = async (blob: Blob) => {
    if (blob.size < 2000) {
      toast.error("That recording was too short. Hold and speak, then tap stop.");
      return;
    }
    setBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      const fd = new FormData();
      fd.append("file", blob, `dictation.${blob.type.includes("mp4") ? "mp4" : "webm"}`);
      fd.append("intensity", intensity);
      if (language) fd.append("language", language);

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/dictate`,
        {
          method: "POST",
          headers: {
            apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: fd,
        }
      );
      if (!resp.ok || !resp.body) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err?.error || `Dictation failed (${resp.status})`);
      }

      // Read the SSE stream: live deltas, then the final cleaned text.
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalText = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buffer.indexOf("\n")) !== -1) {
          let line = buffer.slice(0, idx);
          buffer = buffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          try {
            const p = JSON.parse(line.slice(6));
            if (p.type === "delta" && p.text) onPartial?.(p.text);
            if (p.type === "done" && p.text) finalText = p.text;
            if (p.type === "error") throw new Error(p.error || "Transcription failed");
          } catch (e) {
            if (e instanceof Error && e.message !== "Unexpected end of JSON input") throw e;
          }
        }
      }

      const text = finalText.trim();
      if (!text) {
        toast.error("No speech detected. Try again a little louder.");
        return;
      }
      onText(text);
      toast.success("Dictation added");
    } catch (e: any) {
      toast.error(e?.message || "Dictation failed");
    } finally {
      setBusy(false);
    }
  };

  const toggle = async () => {
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((m) =>
        typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)
      );
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        setRecording(false);
        stopStream();
        void transcribe(new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" }));
      };
      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      toast.error("Microphone access is needed to dictate.");
    }
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <Button
        type="button"
        variant={recording ? "destructive" : "outline"}
        size={size}
        onClick={toggle}
        disabled={busy}
        title={recording ? "Stop and transcribe" : "Dictate with your voice"}
        className={cn(recording && "animate-pulse")}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      </Button>
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="ghost" size={size} title="Dictation settings">
            <Settings2 className="w-3.5 h-3.5" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-56 space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">AI cleanup</Label>
            <Select value={intensity} onValueChange={(v) => saveIntensity(v as Intensity)}>
              <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="off">Off (raw transcript)</SelectItem>
                <SelectItem value="light">Light (fillers only)</SelectItem>
                <SelectItem value="strong">Strong (full polish)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Language</Label>
            <Select value={language || "auto"} onValueChange={(v) => saveLanguage(v === "auto" ? "" : v)}>
              <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                {LANGUAGES.map((l) => (
                  <SelectItem key={l.id || "auto"} value={l.id || "auto"}>{l.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default DictationMicButton;
