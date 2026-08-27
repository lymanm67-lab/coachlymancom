import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Picture-in-Picture floating teleprompter.
 * Uses the Document Picture-in-Picture API (Chrome/Edge/Brave 116+).
 * The PiP window stays on top of all other OS windows — perfect for
 * reading a script over Zoom, Loom, Skool's recorder, OBS, etc.
 */

interface OpenOpts {
  script: string;
  fontSize: number;
  speed: number; // 1-10
  textColor?: string;
  bgOpacity?: number; // 0-100, 0 = fully see-through backdrop
  width?: number;
  height?: number;
}

export function useTeleprompterPiP() {
  const [supported, setSupported] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const winRef = useRef<Window | null>(null);
  const scrollElRef = useRef<HTMLDivElement | null>(null);
  const contentElRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const playingRef = useRef(false);
  const speedRef = useRef(5);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "documentPictureInPicture" in window);
  }, []);

  const stopLoop = () => {
    if (rafRef.current !== null) {
      const w = winRef.current;
      // The loop is driven by the PiP window's own timer so it keeps running
      // while the opener tab is hidden behind Zoom/Skool/OBS.
      try { (w ?? window).clearInterval(rafRef.current); } catch { /* ignore */ }
      rafRef.current = null;
    }
  };

  const startLoop = (win: Window) => {
    stopLoop();
    let last = win.performance?.now?.() ?? Date.now();
    rafRef.current = win.setInterval(() => {
      const now = win.performance?.now?.() ?? Date.now();
      const dt = Math.min(0.25, (now - last) / 1000); last = now;
      const el = scrollElRef.current;
      if (el && playingRef.current) {
        const pxPerSec = 20 + speedRef.current * 18;
        el.scrollTop += pxPerSec * dt;
      }
    }, 16) as unknown as number;
  };

  const close = useCallback(() => {
    stopLoop();
    try { winRef.current?.close(); } catch { /* ignore */ }
    winRef.current = null;
    scrollElRef.current = null;
    contentElRef.current = null;
    playingRef.current = false;
    setIsOpen(false);
  }, []);

  const open = useCallback(async (opts: OpenOpts) => {
    setError(null);
    const dpip: any = (window as any).documentPictureInPicture;
    if (!dpip) {
      const msg = "Picture-in-Picture is not supported in this browser. Use Chrome, Edge, or Brave on desktop.";
      setError(msg);
      throw new Error(msg);
    }
    if (winRef.current) { close(); }
    try {
      const pipWin: Window = await dpip.requestWindow({
        width: opts.width ?? 480,
        height: opts.height ?? 320,
      });
      winRef.current = pipWin;
      speedRef.current = opts.speed;

      const doc = pipWin.document;
      doc.title = "Teleprompter";

      const style = doc.createElement("style");
      style.textContent = `
        :root { color-scheme: dark; }
        html, body { margin: 0; padding: 0; height: 100%; background: transparent; color: ${opts.textColor ?? "#fff"}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; overflow: hidden; }
        .wrap { position: fixed; inset: 0; display: flex; flex-direction: column; background: rgba(0,0,0,${(opts.bgOpacity ?? 70) / 100}); }
        .content { text-shadow: 0 2px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9); }
        .scroll { flex: 1; overflow-y: auto; padding: 28% 24px 80% 24px; scroll-behavior: auto; }
        .scroll::-webkit-scrollbar { display: none; }
        .scroll { scrollbar-width: none; }
        .content { white-space: pre-wrap; line-height: 1.55; font-weight: 600; text-align: center; max-width: 720px; margin: 0 auto; text-shadow: 0 2px 8px rgba(0,0,0,0.85); }
        .readline { position: absolute; top: 32%; left: 0; right: 0; height: 1px; background: rgba(239,68,68,0.55); pointer-events: none; z-index: 5; }
        .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 6px 8px; background: rgba(0,0,0,0.85); border-top: 1px solid rgba(255,255,255,0.12); flex: 0 0 auto; }
        .row { display: flex; align-items: center; gap: 4px; flex: 1 1 130px; min-width: 110px; }
        .bar button { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; padding: 4px 10px; font-size: 12px; cursor: pointer; }
        .bar button:hover { background: rgba(255,255,255,0.16); }
        .bar button.primary { background: #f59e0b; border-color: #f59e0b; color: #111; font-weight: 700; }
        .bar input[type=range] { flex: 1 1 40px; min-width: 40px; width: 100%; accent-color: #f59e0b; }
        .bar label { font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.05em; }
      `;
      doc.head.appendChild(style);

      doc.body.innerHTML = `
        <div class="wrap">
          <div class="readline"></div>
          <div class="scroll" id="scroll">
            <div class="content" id="content" style="font-size:${opts.fontSize}px"></div>
          </div>
          <div class="bar">
            <button id="play" class="primary">Play</button>
            <button id="reset">Reset</button>
            <div class="row"><label>Speed</label><input id="speed" type="range" min="1" max="10" step="1" value="${opts.speed}" /></div>
            <div class="row"><label>Size</label><input id="size" type="range" min="20" max="80" step="2" value="${opts.fontSize}" /></div>
            <div class="row"><label>Fade</label><input id="bg" type="range" min="0" max="100" step="5" value="${opts.bgOpacity ?? 70}" /><span id="bgval" style="font-size:10px;color:rgba(255,255,255,0.6);min-width:26px;text-align:right">${opts.bgOpacity ?? 70}%</span></div>
          </div>
        </div>
      `;

      const scrollEl = doc.getElementById("scroll") as HTMLDivElement;
      const contentEl = doc.getElementById("content") as HTMLDivElement;
      const playBtn = doc.getElementById("play") as HTMLButtonElement;
      const resetBtn = doc.getElementById("reset") as HTMLButtonElement;
      const speedInput = doc.getElementById("speed") as HTMLInputElement;
      const sizeInput = doc.getElementById("size") as HTMLInputElement;
      const bgInput = doc.getElementById("bg") as HTMLInputElement;
      const wrapEl = doc.querySelector(".wrap") as HTMLDivElement;

      contentEl.textContent = opts.script;
      scrollElRef.current = scrollEl;
      contentElRef.current = contentEl;

      playBtn.addEventListener("click", () => {
        playingRef.current = !playingRef.current;
        playBtn.textContent = playingRef.current ? "Pause" : "Play";
      });
      resetBtn.addEventListener("click", () => { scrollEl.scrollTop = 0; });
      speedInput.addEventListener("input", () => { speedRef.current = Number(speedInput.value); });
      sizeInput.addEventListener("input", () => { contentEl.style.fontSize = `${sizeInput.value}px`; });
      const bgVal = doc.getElementById("bgval") as HTMLSpanElement | null;
      bgInput.addEventListener("input", () => {
        wrapEl.style.background = `rgba(0,0,0,${Number(bgInput.value) / 100})`;
        if (bgVal) bgVal.textContent = `${bgInput.value}%`;
      });

      pipWin.addEventListener("pagehide", () => {
        stopLoop();
        winRef.current = null;
        playingRef.current = false;
        setIsOpen(false);
      });

      startLoop(pipWin);
      setIsOpen(true);
    } catch (e: any) {
      const msg = e?.message || "Could not open Picture-in-Picture window";
      setError(msg);
      throw new Error(msg);
    }
  }, [close]);

  const updateScript = useCallback((script: string) => {
    if (contentElRef.current) contentElRef.current.textContent = script;
    if (scrollElRef.current) scrollElRef.current.scrollTop = 0;
  }, []);

  useEffect(() => () => close(), [close]);

  return { supported, isOpen, error, open, close, updateScript };
}
