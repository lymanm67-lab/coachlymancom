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
  const applyBgRef = useRef<((value: number, persist: boolean) => void) | null>(null);
  const applyModeRef = useRef<((mode: string) => void) | null>(null);
  const applyStrengthRef = useRef<((value: number) => void) | null>(null);
  const [bgOpacity, setBgOpacity] = useState<number>(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("teleprompter_pip_bg_opacity") : null;
      if (raw !== null && raw !== "" && !Number.isNaN(Number(raw))) return Number(raw);
    } catch { /* ignore */ }
    return 35;
  });
  const [bgMode, setBgModeState] = useState<string>(() => {
    try {
      const m = typeof window !== "undefined" ? window.localStorage.getItem("teleprompter_pip_bg_mode") : null;
      if (m === "dim" || m === "green" || m === "magenta" || m === "blue") return m;
    } catch { /* ignore */ }
    return "dim";
  });
  const [chromaStrength, setChromaStrengthState] = useState<number>(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem("teleprompter_pip_chroma_strength") : null;
      if (raw !== null && raw !== "" && !Number.isNaN(Number(raw))) return Number(raw);
    } catch { /* ignore */ }
    return 100;
  });

  const setFade = useCallback((value: number) => {
    const v = Math.max(0, Math.min(100, Math.round(value)));
    setBgOpacity(v);
    try { window.localStorage.setItem("teleprompter_pip_bg_opacity", String(v)); } catch { /* ignore */ }
    applyBgRef.current?.(v, true);
  }, []);

  const setBgMode = useCallback((mode: string) => {
    setBgModeState(mode);
    try { window.localStorage.setItem("teleprompter_pip_bg_mode", mode); } catch { /* ignore */ }
    applyModeRef.current?.(mode);
  }, []);

  const setChromaStrength = useCallback((value: number) => {
    const v = Math.max(40, Math.min(100, Math.round(value)));
    setChromaStrengthState(v);
    try { window.localStorage.setItem("teleprompter_pip_chroma_strength", String(v)); } catch { /* ignore */ }
    applyStrengthRef.current?.(v);
  }, []);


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
    const BG_KEY = "teleprompter_pip_bg_opacity";
    let storedBg: number | null = null;
    try {
      const raw = window.localStorage.getItem(BG_KEY);
      if (raw !== null && raw !== "" && !Number.isNaN(Number(raw))) storedBg = Number(raw);
    } catch { /* ignore */ }
    const defaultBg = opts.bgOpacity ?? 70;
    const initialBg = storedBg ?? defaultBg;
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
        .wrap { position: fixed; inset: 0; display: flex; flex-direction: column; background: rgba(0,0,0,${initialBg / 100}); }
        .content { text-shadow: 0 2px 10px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9); }
        .scroll { flex: 1; overflow-y: auto; padding: 28% 24px 80% 24px; scroll-behavior: auto; }
        .scroll::-webkit-scrollbar { display: none; }
        .scroll { scrollbar-width: none; }
        .content { white-space: pre-wrap; line-height: 1.55; font-weight: 600; text-align: center; max-width: 720px; margin: 0 auto; text-shadow: 0 2px 8px rgba(0,0,0,0.85); }
        .readline { position: absolute; top: 32%; left: 0; right: 0; height: 1px; background: rgba(239,68,68,0.55); pointer-events: none; z-index: 5; }
        .badge { position: absolute; top: 6px; right: 8px; z-index: 6; font-size: 10px; letter-spacing: 0.05em; text-transform: uppercase; color: rgba(255,255,255,0.85); background: rgba(0,0,0,0.55); border: 1px solid rgba(255,255,255,0.18); border-radius: 999px; padding: 2px 8px; pointer-events: none; text-shadow: 0 1px 4px rgba(0,0,0,0.9); }
        /* Always-visible floating fade dock (works even if the bottom toolbar is off-screen) */
        .fadedock { position: fixed; top: 4px; left: 6px; z-index: 20; display: flex; align-items: center; gap: 5px; background: rgba(0,0,0,0.72); border: 1px solid rgba(255,255,255,0.2); border-radius: 999px; padding: 3px 8px; }
        .fadedock label { font-size: 9px; color: rgba(255,255,255,0.75); text-transform: uppercase; letter-spacing: 0.06em; }
        .fadedock input[type=range] { width: 84px; accent-color: #f59e0b; }
        .fadedock span { font-size: 10px; color: rgba(255,255,255,0.8); min-width: 26px; text-align: right; }
        .fadedock select { font-size: 10px; background: rgba(0,0,0,0.6); color: #fff; border: 1px solid rgba(255,255,255,0.25); border-radius: 6px; padding: 1px 3px; }
        .bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 6px; padding: 6px 8px; background: rgba(0,0,0,0.85); border-top: 1px solid rgba(255,255,255,0.12); flex: 0 0 auto; }
        .row { display: flex; align-items: center; gap: 4px; flex: 1 1 130px; min-width: 110px; }
        .bar button { background: rgba(255,255,255,0.08); color: #fff; border: 1px solid rgba(255,255,255,0.18); border-radius: 6px; padding: 4px 10px; font-size: 12px; cursor: pointer; }
        .bar button:hover { background: rgba(255,255,255,0.16); }
        .bar button.primary { background: #f59e0b; border-color: #f59e0b; color: #111; font-weight: 700; }
        .bar input[type=range] { flex: 1 1 40px; min-width: 40px; width: 100%; accent-color: #f59e0b; }
        .bar label { font-size: 10px; color: rgba(255,255,255,0.6); text-transform: uppercase; letter-spacing: 0.05em; }
        /* Compact toolbar mode for very narrow pop-outs: Fade always on its own full-width row */
        body.compact .bar { gap: 3px 4px; padding: 4px 6px; }
        body.compact .bar button { padding: 3px 7px; font-size: 11px; }
        body.compact .row { flex: 1 1 70px; min-width: 62px; }
        body.compact .row label { display: none; }
        body.compact .row-fade { order: -1; flex: 1 1 100%; min-width: 100%; }
        body.compact .row-fade label { display: inline; }
      `;
      doc.head.appendChild(style);

      doc.body.innerHTML = `
        <div class="wrap">
          <div class="readline"></div>
          <div class="fadedock"><label>Fade</label><input id="bgdock" type="range" min="0" max="100" step="5" value="${initialBg}" /><span id="bgdockval">${initialBg}%</span><select id="bgmode" title="Backdrop mode"><option value="dim">Dim</option><option value="green">Green key</option><option value="magenta">Magenta key</option><option value="blue">Blue key</option></select></div>
          <div class="badge" id="badge">Fade ${initialBg}%</div>
          <div class="scroll" id="scroll">
            <div class="content" id="content" style="font-size:${opts.fontSize}px"></div>
          </div>
          <div class="bar" id="bar">
            <button id="play" class="primary">Play</button>
            <button id="reset">Top</button>
            <button id="resetlayout" title="Restore controls layout">Reset UI</button>
            <div class="row"><label>Speed</label><input id="speed" type="range" min="1" max="10" step="1" value="${opts.speed}" /></div>
            <div class="row"><label>Size</label><input id="size" type="range" min="20" max="80" step="2" value="${opts.fontSize}" /></div>
            <div class="row row-fade"><label>Fade</label><input id="bg" type="range" min="0" max="100" step="5" value="${initialBg}" /><span id="bgval" style="font-size:10px;color:rgba(255,255,255,0.6);min-width:26px;text-align:right">${initialBg}%</span></div>
          </div>
        </div>
      `;

      const scrollEl = doc.getElementById("scroll") as HTMLDivElement;
      const contentEl = doc.getElementById("content") as HTMLDivElement;
      const playBtn = doc.getElementById("play") as HTMLButtonElement;
      const resetBtn = doc.getElementById("reset") as HTMLButtonElement;
      const resetLayoutBtn = doc.getElementById("resetlayout") as HTMLButtonElement;
      const speedInput = doc.getElementById("speed") as HTMLInputElement;
      const sizeInput = doc.getElementById("size") as HTMLInputElement;
      const bgInput = doc.getElementById("bg") as HTMLInputElement;
      const bgDock = doc.getElementById("bgdock") as HTMLInputElement;
      const bgDockVal = doc.getElementById("bgdockval") as HTMLSpanElement | null;
      const wrapEl = doc.querySelector(".wrap") as HTMLDivElement;
      const barEl = doc.getElementById("bar") as HTMLDivElement;
      const badgeEl = doc.getElementById("badge") as HTMLDivElement;
      const bgVal = doc.getElementById("bgval") as HTMLSpanElement | null;


      contentEl.textContent = opts.script;
      scrollElRef.current = scrollEl;
      contentElRef.current = contentEl;

      const applyCompact = () => {
        doc.body.classList.toggle("compact", pipWin.innerWidth < 420);
      };
      applyCompact();
      pipWin.addEventListener("resize", applyCompact);

      const MODE_KEY = "teleprompter_pip_bg_mode";
      const STRENGTH_KEY = "teleprompter_pip_chroma_strength";
      const bgModeSel = doc.getElementById("bgmode") as HTMLSelectElement | null;
      const CHROMA: Record<string, string> = { green: "#00b140", magenta: "#ff00ff", blue: "#0047bb" };
      let mode = "dim";
      try {
        const m = window.localStorage.getItem(MODE_KEY);
        if (m && (m === "dim" || m in CHROMA)) mode = m;
      } catch { /* ignore */ }
      let strength = 100;
      try {
        const s = window.localStorage.getItem(STRENGTH_KEY);
        if (s !== null && s !== "" && !Number.isNaN(Number(s))) strength = Math.max(40, Math.min(100, Number(s)));
      } catch { /* ignore */ }
      if (bgModeSel) bgModeSel.value = mode;

      const applyBg = (value: number, persist: boolean) => {
        const v = Math.max(0, Math.min(100, Math.round(value)));
        if (mode !== "dim") {
          // Solid key colour; strength blends the key toward black so a lighter
          // key can be used when OBS/Zoom spill removal clips the text edges.
          wrapEl.style.background = CHROMA[mode];
          wrapEl.style.opacity = "1";
          wrapEl.style.filter = `saturate(${strength}%) brightness(${60 + strength * 0.4}%)`;
        } else {
          wrapEl.style.background = `rgba(0,0,0,${v / 100})`;
          wrapEl.style.filter = "none";
        }
        if (bgVal) bgVal.textContent = `${v}%`;
        if (bgDockVal) bgDockVal.textContent = `${v}%`;
        if (badgeEl) badgeEl.textContent = mode === "dim" ? `Fade ${v}%` : `${mode} key ${strength}%`;
        if (bgInput.value !== String(v)) bgInput.value = String(v);
        if (bgDock && bgDock.value !== String(v)) bgDock.value = String(v);
        setBgOpacity(v);
        if (persist) {
          try { window.localStorage.setItem(BG_KEY, String(v)); } catch { /* ignore */ }
        }
      };
      applyBgRef.current = applyBg;
      applyModeRef.current = (next: string) => {
        mode = next;
        if (bgModeSel) bgModeSel.value = next;
        applyBg(Number(bgInput.value), false);
      };
      applyStrengthRef.current = (next: number) => {
        strength = Math.max(40, Math.min(100, Math.round(next)));
        applyBg(Number(bgInput.value), false);
      };
      applyBg(initialBg, false);

      bgModeSel?.addEventListener("change", () => {
        mode = bgModeSel.value;
        try { window.localStorage.setItem(MODE_KEY, mode); } catch { /* ignore */ }
        setBgModeState(mode);
        applyBg(Number(bgInput.value), false);
      });



      playBtn.addEventListener("click", () => {
        playingRef.current = !playingRef.current;
        playBtn.textContent = playingRef.current ? "Pause" : "Play";
      });
      resetBtn.addEventListener("click", () => { scrollEl.scrollTop = 0; });
      speedInput.addEventListener("input", () => { speedRef.current = Number(speedInput.value); });
      sizeInput.addEventListener("input", () => { contentEl.style.fontSize = `${sizeInput.value}px`; });
      bgInput.addEventListener("input", () => { applyBg(Number(bgInput.value), true); });
      bgDock?.addEventListener("input", () => { applyBg(Number(bgDock.value), true); });


      resetLayoutBtn.addEventListener("click", () => {
        // Restore default toolbar layout and bring the Fade slider back into view
        barEl.removeAttribute("style");
        barEl.querySelectorAll<HTMLElement>(".row").forEach((r) => r.removeAttribute("style"));
        doc.body.classList.remove("compact");
        applyCompact();
        bgInput.value = String(defaultBg);
        applyBg(defaultBg, true);
        try { bgInput.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch { /* ignore */ }
        bgInput.focus();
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

  return { supported, isOpen, error, open, close, updateScript, bgOpacity, setFade, bgMode, setBgMode, chromaStrength, setChromaStrength };
}
