import { useState, useRef, useCallback, useEffect } from "react";

export function useTeleprompterScroll() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(5);
  const [fontSize, setFontSize] = useState(36);
  const scrollRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const animFrameRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const speedRef = useRef(speed);
  const scrollOffsetRef = useRef(0);

  useEffect(() => { speedRef.current = speed; }, [speed]);

  const getMaxOffset = useCallback(() => {
    const viewport = scrollRef.current;
    if (!viewport) return 0;
    return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  }, []);

  const applyOffset = useCallback((nextOffset: number) => {
    const viewport = scrollRef.current;
    if (!viewport) return 0;
    const maxOffset = getMaxOffset();
    const clamped = Math.min(maxOffset, Math.max(0, nextOffset));
    viewport.scrollTop = clamped;
    scrollOffsetRef.current = clamped;
    return clamped;
  }, [getMaxOffset]);

  const stopScrolling = useCallback(() => {
    if (animFrameRef.current) { clearInterval(animFrameRef.current); animFrameRef.current = null; }
    setIsPlaying(false);
  }, []);

  const startScrolling = useCallback(() => {
    const begin = () => {
      const maxOffset = getMaxOffset();
      if (maxOffset <= 0) return;
      if (scrollOffsetRef.current >= maxOffset - 2) applyOffset(0);
      if (animFrameRef.current) clearInterval(animFrameRef.current);
      setIsPlaying(true);
      let lastTick = performance.now();
      animFrameRef.current = setInterval(() => {
        const now = performance.now();
        const deltaMultiplier = Math.max(0.5, (now - lastTick) / 16.6667);
        lastTick = now;
        const step = Math.max(0.6, speedRef.current * 0.8) * deltaMultiplier;
        const next = applyOffset(scrollOffsetRef.current + step);
        if (next >= getMaxOffset() - 1) stopScrolling();
      }, 16);
    };
    const initialMax = getMaxOffset();
    if (initialMax <= 0) {
      let attempts = 0;
      const waitForLayout = () => {
        if (getMaxOffset() > 0) { begin(); return; }
        attempts += 1;
        if (attempts < 24) requestAnimationFrame(waitForLayout);
      };
      requestAnimationFrame(waitForLayout);
      return;
    }
    begin();
  }, [applyOffset, getMaxOffset, stopScrolling]);

  const nudgeScroll = useCallback((direction: "up" | "down") => {
    const amount = Math.max(40, fontSize * 1.75);
    applyOffset(scrollOffsetRef.current + (direction === "down" ? amount : -amount));
  }, [applyOffset, fontSize]);

  const resetScroll = useCallback(() => { stopScrolling(); applyOffset(0); }, [applyOffset, stopScrolling]);

  const handlePlayPause = useCallback(() => {
    if (isPlaying) { stopScrolling(); return; }
    startScrolling();
  }, [isPlaying, startScrolling, stopScrolling]);

  useEffect(() => {
    return () => { if (animFrameRef.current) clearInterval(animFrameRef.current); };
  }, []);

  return {
    isPlaying, speed, setSpeed, fontSize, setFontSize,
    scrollRef, contentRef,
    nudgeScroll, resetScroll, handlePlayPause, stopScrolling, applyOffset,
  };
}
