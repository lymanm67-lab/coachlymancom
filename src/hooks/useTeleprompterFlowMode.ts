import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Flow mode: listens to the user's voice and advances the teleprompter
 * scroll position to keep up with the words being spoken.
 *
 * Uses Web Speech API (SpeechRecognition) — best support in Chromium browsers.
 */

type SpeechRecognitionLike = any;

const W: any = typeof window !== "undefined" ? window : {};
const SR: any = W.SpeechRecognition || W.webkitSpeechRecognition;

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .split(/\s+/)
    .filter(Boolean);

interface UseFlowModeOpts {
  script: string;
  scrollRef: React.RefObject<HTMLDivElement>;
  contentRef: React.RefObject<HTMLDivElement>;
  applyOffset: (n: number) => number;
}

export function useTeleprompterFlowMode({ script, scrollRef, contentRef, applyOffset }: UseFlowModeOpts) {
  const [isListening, setIsListening] = useState(false);
  const [supported] = useState<boolean>(!!SR);
  const [error, setError] = useState<string | null>(null);
  const [matchedIndex, setMatchedIndex] = useState(0);

  const recognitionRef = useRef<SpeechRecognitionLike>(null);
  const wordsRef = useRef<string[]>([]);
  const cursorRef = useRef(0);

  // Re-tokenize the script whenever it changes
  useEffect(() => {
    wordsRef.current = normalize(script);
    cursorRef.current = 0;
    setMatchedIndex(0);
  }, [script]);

  const advanceTo = useCallback(
    (wordIdx: number) => {
      const total = wordsRef.current.length;
      if (total === 0) return;
      const ratio = Math.min(1, Math.max(0, wordIdx / total));
      const viewport = scrollRef.current;
      const content = contentRef.current;
      if (!viewport || !content) return;
      // Map word position to scroll position (content includes top padding for read-line)
      const max = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
      // Aim to keep the spoken word slightly above the read line (~33vh)
      const target = ratio * max;
      applyOffset(target);
    },
    [applyOffset, scrollRef, contentRef]
  );

  const onResult = useCallback(
    (event: any) => {
      const results = event.results;
      // Only process the latest result chunk
      const lastIdx = results.length - 1;
      const transcript = results[lastIdx][0]?.transcript || "";
      const heard = normalize(transcript);
      if (heard.length === 0) return;

      const words = wordsRef.current;
      // Look ahead within a small window from the current cursor for the next match
      const WINDOW = 40;
      const start = cursorRef.current;
      const end = Math.min(words.length, start + WINDOW);

      // Try to match the last 1-3 heard words to the upcoming script slice
      for (let nGram = Math.min(3, heard.length); nGram >= 1; nGram--) {
        const tail = heard.slice(-nGram);
        for (let i = end - nGram; i >= start; i--) {
          let ok = true;
          for (let k = 0; k < nGram; k++) {
            if (words[i + k] !== tail[k]) { ok = false; break; }
          }
          if (ok) {
            cursorRef.current = i + nGram;
            setMatchedIndex(cursorRef.current);
            advanceTo(cursorRef.current);
            return;
          }
        }
      }
    },
    [advanceTo]
  );

  const start = useCallback(() => {
    if (!SR) { setError("Voice scroll not supported in this browser. Try Chrome or Edge."); return; }
    if (recognitionRef.current) return;
    try {
      const rec = new SR();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = "en-US";
      rec.onresult = onResult;
      rec.onerror = (e: any) => {
        if (e?.error === "no-speech" || e?.error === "audio-capture") return;
        setError(e?.error || "Voice recognition error");
      };
      rec.onend = () => {
        // Auto-restart while listening flag is on (Chrome ends after silence)
        if (recognitionRef.current === rec) {
          try { rec.start(); } catch { /* ignore */ }
        }
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      setError(null);
    } catch (e: any) {
      setError(e?.message || "Could not start voice recognition");
    }
  }, [onResult]);

  const stop = useCallback(() => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) { try { rec.stop(); } catch { /* ignore */ } }
    setIsListening(false);
  }, []);

  const toggle = useCallback(() => {
    if (isListening) stop(); else start();
  }, [isListening, start, stop]);

  const resetCursor = useCallback(() => {
    cursorRef.current = 0;
    setMatchedIndex(0);
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { isListening, supported, error, matchedIndex, totalWords: wordsRef.current.length, toggle, start, stop, resetCursor };
}
