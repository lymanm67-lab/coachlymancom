import { useRef, useState } from "react";
import { Mic, Square, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DictationMicButtonProps {
  /** Called with the transcribed text; parent decides how to merge it into the field. */
  onText: (text: string) => void;
  className?: string;
  size?: "sm" | "icon";
}

/**
 * One-tap voice dictation: record a short clip, transcribe it, append the text.
 * Self-contained MediaRecorder segment (no timeslice) so every blob is decodable.
 */
export function DictationMicButton({ onText, className, size = "icon" }: DictationMicButtonProps) {
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const transcribe = async (blob: Blob) => {
    if (blob.size < 2000) {
      toast.error("That recording was too short. Hold and speak, then tap stop.");
      return;
    }
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", blob, `dictation.${blob.type.includes("mp4") ? "mp4" : "webm"}`);
      const { data, error } = await supabase.functions.invoke("dictate", { body: fd });
      if (error) throw error;
      const text = (data?.text || "").trim();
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
    <Button
      type="button"
      variant={recording ? "destructive" : "outline"}
      size={size}
      onClick={toggle}
      disabled={busy}
      title={recording ? "Stop and transcribe" : "Dictate with your voice"}
      className={cn(recording && "animate-pulse", className)}
    >
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
    </Button>
  );
}

export default DictationMicButton;
