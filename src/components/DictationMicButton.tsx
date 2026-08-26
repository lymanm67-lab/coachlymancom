import { useRef, useState } from "react";
import { Mic, Square, Loader2, Settings2, Pause, Play, Sparkles } from "lucide-react";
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
  /** Merges dictated text into the field value. Used for live preview and final replacement. */
  mergeText?: (currentText: string, dictatedText: string) => string;
  /** Returns the current field value, enabling the "Clean up text" manual action. */
  getCurrentText?: () => string;
  /** Replaces the field value (used by manual cleanup). Falls back to onText. */
  onReplace?: (text: string) => void;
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

const PRESETS = [
  { id: "", label: "None (plain text)" },
  { id: "email", label: "Email" },
  { id: "social", label: "Social post" },
  { id: "shownotes", label: "Show notes" },
];

const LS_INTENSITY = "dictate_intensity";
const LS_LANGUAGE = "dictate_language";
const LS_PRESET = "dictate_preset";

type BrowserSpeechRecognitionEvent = Event & {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0?: { transcript?: string };
  }>;
};

type BrowserSpeechRecognition = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

declare global {
  interface Window {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  }
}

/**
 * One-tap voice dictation: record a short clip, preview live browser speech,
 * optional AI cleanup (Off / Light / Strong), style presets, and manual cleanup
 * of already-typed text. Supports pause/resume without losing the recording.
 * Self-contained MediaRecorder segment (no timeslice) so every blob is decodable.
 */
export function DictationMicButton({ onText, onPartial, mergeText, getCurrentText, onReplace, className, size = "icon" }: DictationMicButtonProps) {
  const [recording, setRecording] = useState(false);
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [intensity, setIntensity] = useState<Intensity>(
    () => (localStorage.getItem(LS_INTENSITY) as Intensity) || "strong"
  );
  const [language, setLanguage] = useState(() => localStorage.getItem(LS_LANGUAGE) || "");
  const [preset, setPreset] = useState(() => localStorage.getItem(LS_PRESET) || "");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const baseTextRef = useRef("");
  const liveFinalTextRef = useRef("");
  const livePreviewActiveRef = useRef(false);
  const recordingStateRef = useRef(false);
  const pausedStateRef = useRef(false);
  const restartSpeechRef = useRef(false);

  const stopStream = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };

  const mergeDictatedText = (currentText: string, dictatedText: string) => {
    const cleanText = dictatedText.trim();
    if (!cleanText) return currentText;
    if (mergeText) return mergeText(currentText, cleanText);
    return currentText ? `${currentText} ${cleanText}` : cleanText;
  };

  const showLivePreview = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    livePreviewActiveRef.current = true;
    onPartial?.(cleanText);
    if (onReplace) onReplace(mergeDictatedText(baseTextRef.current, cleanText));
  };

  const stopLiveRecognition = () => {
    restartSpeechRef.current = false;
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (!recognition) return;
    recognition.onend = null;
    try {
      recognition.stop();
    } catch {
      // Browser speech recognition may already be stopped.
    }
  };

  const startLiveRecognition = () => {
    if (!onReplace) return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = language || "";
      restartSpeechRef.current = true;
      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const transcript = event.results[i]?.[0]?.transcript?.trim() || "";
          if (!transcript) continue;
          if (event.results[i]?.isFinal) finalText = `${finalText} ${transcript}`.trim();
          else interimText = `${interimText} ${transcript}`.trim();
        }
        if (finalText) liveFinalTextRef.current = `${liveFinalTextRef.current} ${finalText}`.trim();
        const liveText = `${liveFinalTextRef.current} ${interimText}`.trim();
        showLivePreview(liveText);
      };
      recognition.onerror = () => {
        // Keep recording audio even if live browser speech recognition is unavailable.
      };
      recognition.onend = () => {
        if (!restartSpeechRef.current || !recordingStateRef.current || pausedStateRef.current) return;
        window.setTimeout(() => startLiveRecognition(), 250);
      };
      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      recognitionRef.current = null;
    }
  };

  const saveIntensity = (v: Intensity) => {
    setIntensity(v);
    localStorage.setItem(LS_INTENSITY, v);
  };
  const saveLanguage = (v: string) => {
    setLanguage(v);
    localStorage.setItem(LS_LANGUAGE, v);
  };
  const savePreset = (v: string) => {
    setPreset(v);
    localStorage.setItem(LS_PRESET, v);
  };

  const authHeaders = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;
    return {
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    } as Record<string, string>;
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
      fd.append("intensity", intensity);
      if (language) fd.append("language", language);
      if (preset) fd.append("preset", preset);

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/dictate`,
        { method: "POST", headers: await authHeaders(), body: fd }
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
            if (p.type === "delta" && p.text) showLivePreview(p.text);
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
      if (onReplace && livePreviewActiveRef.current) onReplace(mergeDictatedText(baseTextRef.current, text));
      else onText(text);
      toast.success("Dictation added");
    } catch (e: any) {
      toast.error(e?.message || "Dictation failed");
    } finally {
      setBusy(false);
    }
  };

  /** Manual cleanup: run the AI cleanup pass on the field's current (edited) text. */
  const manualCleanup = async () => {
    const current = getCurrentText?.().trim();
    if (!current) {
      toast.error("Type or dictate some text first.");
      return;
    }
    setCleaning(true);
    try {
      const fd = new FormData();
      fd.append("text", current);
      fd.append("intensity", intensity === "off" ? "strong" : intensity);
      if (preset) fd.append("preset", preset);

      const resp = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/dictate`,
        { method: "POST", headers: await authHeaders(), body: fd }
      );
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.text) throw new Error(data?.error || `Cleanup failed (${resp.status})`);
      (onReplace || onText)(data.text.trim());
      toast.success("Text cleaned up");
    } catch (e: any) {
      toast.error(e?.message || "Cleanup failed");
    } finally {
      setCleaning(false);
    }
  };

  const togglePause = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (paused) {
      rec.resume();
      pausedStateRef.current = false;
      setPaused(false);
      startLiveRecognition();
    } else {
      rec.pause();
      pausedStateRef.current = true;
      setPaused(true);
      stopLiveRecognition();
    }
  };

  const toggle = async () => {
    if (recording) {
      recordingStateRef.current = false;
      pausedStateRef.current = false;
      stopLiveRecognition();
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
      baseTextRef.current = getCurrentText?.() || "";
      liveFinalTextRef.current = "";
      livePreviewActiveRef.current = false;
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data); };
      rec.onstop = () => {
        recordingStateRef.current = false;
        pausedStateRef.current = false;
        setRecording(false);
        setPaused(false);
        stopStream();
        void transcribe(new Blob(chunksRef.current, { type: rec.mimeType || "audio/webm" }));
      };
      recorderRef.current = rec;
      rec.start();
      recordingStateRef.current = true;
      pausedStateRef.current = false;
      setRecording(true);
      startLiveRecognition();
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
        className={cn(recording && !paused && "animate-pulse")}
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : recording ? <Square className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      </Button>
      {recording && (
        <Button
          type="button"
          variant="outline"
          size={size}
          onClick={togglePause}
          title={paused ? "Resume recording" : "Pause recording"}
        >
          {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </Button>
      )}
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
            <Label className="text-xs">Preset</Label>
            <Select value={preset || "none"} onValueChange={(v) => savePreset(v === "none" ? "" : v)}>
              <SelectTrigger className="h-8"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRESETS.map((p) => (
                  <SelectItem key={p.id || "none"} value={p.id || "none"}>{p.label}</SelectItem>
                ))}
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
          {getCurrentText && (
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={manualCleanup}
              disabled={cleaning || busy}
            >
              {cleaning ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <Sparkles className="w-3.5 h-3.5 mr-1.5" />}
              Clean up current text
            </Button>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default DictationMicButton;
