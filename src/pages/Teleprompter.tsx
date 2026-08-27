import { useState, useRef, useEffect, useCallback } from "react";
import { Helmet } from "react-helmet-async";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  Play, Pause, RotateCcw, Camera, CameraOff, Type, Maximize, Minimize, FlipHorizontal,
  ChevronUp, ChevronDown, FileText, Settings, Clipboard, Circle, Square, Download,
  Upload, Cloud, Loader2, Eye, Save, Pencil, Check, HelpCircle, PictureInPicture2, Wand2,
} from "lucide-react";
import { useTeleprompterPiP } from "@/hooks/useTeleprompterPiP";
import { TeleprompterHowTo } from "@/components/teleprompter/TeleprompterHowTo";
import { TeleprompterInstall } from "@/components/teleprompter/TeleprompterInstall";
import { ChromaKeyPanel, type ChromaMode } from "@/components/teleprompter/ChromaKeyPanel";

import { useTeleprompterScroll } from "@/hooks/useTeleprompterScroll";
import { useTeleprompterCamera } from "@/hooks/useTeleprompterCamera";
import { useTeleprompterRecordings } from "@/hooks/useTeleprompterRecordings";
import { useTeleprompterFlowMode } from "@/hooks/useTeleprompterFlowMode";
import { useTeleprompterRemote, type RemoteCommand } from "@/hooks/useTeleprompterRemote";
import { useTeleprompterLibrary, type ScriptItem } from "@/hooks/useTeleprompterLibrary";
import { FlowModePanel, RemotePanel, LibraryPanel } from "@/components/teleprompter/TeleprompterPanels";

const DEFAULT_SCRIPT = `Welcome to the CoachLyman Teleprompter.

Paste or type your script here, then press Play to start scrolling.

Adjust the speed, font size, and margins to your liking.

Turn on your camera to record while reading.`;

const SCRIPT_FILES = [
  { name: "High-Ticket Offer (All Funnels)", path: "/scripts/high-ticket-offer-script.txt" },
  { name: "DODD 5 Systems VSL", path: "/scripts/dodd-5-systems-vsl-script.txt" },
  { name: "Sacred Not Sinful - VSL", path: "/scripts/sacred-not-sinful-vsl-script.txt" },
  { name: "Sacred Not Sinful - OTM", path: "/scripts/sacred-not-sinful-otm-script.txt" },
  { name: "Sacred Not Sinful - Downsell", path: "/scripts/sacred-not-sinful-downsell-script.txt" },
  { name: "Shattered Masks - VSL", path: "/scripts/shattered-masks-vsl-script.txt" },
  { name: "Shattered Masks - OTM", path: "/scripts/shattered-masks-otm-script.txt" },
  { name: "Shattered Masks - Downsell", path: "/scripts/shattered-masks-downsell-script.txt" },
  { name: "Focused Driven Lifestyles - VSL", path: "/scripts/focused-driven-lifestyles-vsl-script.txt" },
  { name: "Focused Driven Lifestyles - OTM", path: "/scripts/focused-driven-lifestyles-otm-script.txt" },
  { name: "Focused Driven Lifestyles - Downsell", path: "/scripts/focused-driven-lifestyles-downsell-script.txt" },
  { name: "7-Minute Success Journal - VSL", path: "/scripts/7-minute-success-journal-vsl-script.txt" },
  { name: "7-Minute Success Journal - OTM", path: "/scripts/7-minute-success-journal-otm-script.txt" },
  { name: "7-Minute Success Journal - Downsell", path: "/scripts/7-minute-success-journal-downsell-script.txt" },
  { name: "Harmony in the Hustle - VSL", path: "/scripts/harmony-in-the-hustle-vsl-script.txt" },
  { name: "Harmony in the Hustle - OTM", path: "/scripts/harmony-in-the-hustle-otm-script.txt" },
  { name: "Harmony in the Hustle - Downsell", path: "/scripts/harmony-in-the-hustle-downsell-script.txt" },
  { name: "Start & Grow - VSL", path: "/scripts/start-grow-vsl-script.txt" },
  { name: "Start & Grow - OTM", path: "/scripts/start-grow-otm-script.txt" },
  { name: "Start & Grow - Downsell", path: "/scripts/start-grow-downsell-script.txt" },
  { name: "Focused Driven Agency - VSL", path: "/scripts/focused-driven-agency-vsl-script.txt" },
  { name: "Focused Driven Agency - OTM", path: "/scripts/focused-driven-agency-otm-script.txt" },
  { name: "Focused Driven Agency - Downsell", path: "/scripts/focused-driven-agency-downsell-script.txt" },
  { name: "Ad Blueprint - VSL", path: "/scripts/focused-driven-ad-blueprint-vsl-script.txt" },
  { name: "Capital Credit & Funding - VSL", path: "/scripts/focusos-capital-credit-funding-vsl-script.txt" },
  { name: "FOCUS Six Sigma - VSL", path: "/scripts/focus-six-sigma-vsl-script.txt" },
  { name: "Webinar Funnel - VSL", path: "/scripts/webinar-funnel-vsl-script.txt" },
  { name: "Webinar Funnel - OTM", path: "/scripts/webinar-funnel-otm-script.txt" },
  { name: "Webinar Funnel - Downsell", path: "/scripts/webinar-funnel-downsell-script.txt" },
  { name: "Join Community - VSL", path: "/scripts/join-community-vsl-script.txt" },
  { name: "Join Community - OTM", path: "/scripts/join-community-otm-script.txt" },
  { name: "Join Community - Downsell", path: "/scripts/join-community-downsell-script.txt" },
  { name: "Free Guide - VSL", path: "/scripts/free-guide-vsl-script.txt" },
  { name: "Free Guide - OTM", path: "/scripts/free-guide-otm-script.txt" },
  { name: "Free Guide - Downsell", path: "/scripts/free-guide-downsell-script.txt" },
];

const Teleprompter = () => {
  const { toast } = useToast();
  const [script, setScript] = useState(DEFAULT_SCRIPT);
  const [textColor, setTextColor] = useState("#ffffff");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSettings, setShowSettings] = useState(true);
  const [loadingScripts, setLoadingScripts] = useState(false);
  const [savedScripts, setSavedScripts] = useState<{ name: string; content: string; isUserSaved: boolean }[]>([]);
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [showLibrary, setShowLibrary] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const [showInstall, setShowInstall] = useState(false);
  const [showChroma, setShowChroma] = useState(false);

  const [selectedScript, setSelectedScript] = useState<ScriptItem | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  const scroll = useTeleprompterScroll();
  const camera = useTeleprompterCamera();
  const recordings = useTeleprompterRecordings();
  const library = useTeleprompterLibrary();
  const flow = useTeleprompterFlowMode({
    script,
    scrollRef: scroll.scrollRef,
    contentRef: scroll.contentRef,
    applyOffset: scroll.applyOffset,
  });
  const pip = useTeleprompterPiP();


  // Remote command handler — applies incoming commands to local scroll/font
  const handleRemoteCommand = useCallback((cmd: RemoteCommand) => {
    switch (cmd.type) {
      case "play": if (!scroll.isPlaying) scroll.handlePlayPause(); break;
      case "pause": if (scroll.isPlaying) scroll.handlePlayPause(); break;
      case "reset": scroll.resetScroll(); break;
      case "scroll": scroll.nudgeScroll(cmd.direction); break;
      case "speed": scroll.setSpeed(cmd.value); break;
      case "fontSize": scroll.setFontSize(cmd.value); break;
    }
  }, [scroll]);
  const remote = useTeleprompterRemote({ onCommand: handleRemoteCommand });

  // Re-align content when script/font changes
  useEffect(() => { scroll.stopScrolling(); scroll.applyOffset(0); }, [script, scroll.fontSize]);

  // Fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement && containerRef.current) { containerRef.current.requestFullscreen(); setIsFullscreen(true); }
    else if (document.fullscreenElement) { document.exitFullscreen(); setIsFullscreen(false); }
  }, []);

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") { e.preventDefault(); scroll.handlePlayPause(); }
      if (e.code === "ArrowUp") { e.preventDefault(); scroll.setSpeed((s) => Math.min(10, s + 1)); }
      if (e.code === "ArrowDown") { e.preventDefault(); scroll.setSpeed((s) => Math.max(1, s - 1)); }
      if (e.code === "KeyR" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); scroll.resetScroll(); }
      if (e.code === "KeyF" && !e.metaKey && !e.ctrlKey) { e.preventDefault(); toggleFullscreen(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [scroll.handlePlayPause, scroll.resetScroll, toggleFullscreen]);

  const loadStoredScripts = async () => {
    setLoadingScripts(true);
    try {
      const loaded: { name: string; content: string; isUserSaved: boolean }[] = [];
      for (const sf of SCRIPT_FILES) {
        try { const res = await fetch(sf.path); if (res.ok) loaded.push({ name: sf.name, content: await res.text(), isUserSaved: false }); } catch { /* skip */ }
      }
      try { const saved = JSON.parse(localStorage.getItem("teleprompter-scripts") || "[]"); loaded.push(...saved.map((s: any) => ({ ...s, isUserSaved: true }))); } catch { /* skip */ }
      setSavedScripts(loaded);
    } finally { setLoadingScripts(false); }
  };

  const saveScript = () => {
    const name = prompt("Script name:");
    if (!name?.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem("teleprompter-scripts") || "[]");
      const updated = existing.filter((s: any) => s.name !== name.trim());
      updated.push({ name: name.trim(), content: script });
      localStorage.setItem("teleprompter-scripts", JSON.stringify(updated));
      toast({ title: "Script saved" });
    } catch { toast({ title: "Save failed", variant: "destructive" }); }
  };

  const pasteFromClipboard = async () => {
    try {
      setPasteError(null);
      const text = await navigator.clipboard.readText();
      if (text) { setScript(text); scroll.resetScroll(); } else setPasteError("Clipboard is empty.");
    } catch { setPasteError("Clipboard access was blocked. Click in the script box and use Ctrl/Cmd+V."); }
  };

  return (
    <>
      <Helmet>
        <title>Teleprompter | CoachLyman</title>
        <meta name="description" content="Professional teleprompter with camera overlay for recording video scripts." />
      </Helmet>

      <div ref={containerRef} className="h-screen w-screen bg-black flex flex-col overflow-hidden relative">
        {/* Camera background */}
        <video ref={camera.videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover z-0"
          style={{ opacity: camera.cameraOn ? camera.cameraOpacity / 100 : 0, transform: camera.mirrorCamera ? "scaleX(-1)" : "none", display: camera.cameraOn ? "block" : "none" }} />

        {camera.cameraOn && (
          <div className="absolute top-4 right-4 z-20 w-56 h-32 rounded-lg overflow-hidden border border-border bg-card/80 shadow-xl">
            <video ref={camera.previewVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: camera.mirrorCamera ? "scaleX(-1)" : "none" }} />
            {camera.isRecording && (
              <div className="absolute top-1 left-1 flex items-center gap-1 bg-red-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                <Circle className="w-2 h-2 fill-current animate-pulse" /> REC {camera.formatTime(camera.recordingTime)}
              </div>
            )}
          </div>
        )}

        {/* Scrolling script overlay */}
        <div className="flex-1 relative z-10">
          <div className="absolute top-1/3 left-0 right-0 h-px bg-red-500/40 z-20 pointer-events-none" />
          {camera.recordingCountdown !== null && (
            <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
              <div className="rounded-full border border-border bg-background/80 text-foreground backdrop-blur-md h-28 w-28 flex items-center justify-center text-5xl font-bold shadow-2xl">{camera.recordingCountdown}</div>
            </div>
          )}
          <div ref={scroll.scrollRef} className="absolute inset-0 overflow-y-auto px-8 md:px-16 lg:px-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div ref={scroll.contentRef} className="pt-[33vh] pb-[120vh]">
              <div className="text-center leading-relaxed font-semibold whitespace-pre-wrap max-w-4xl mx-auto"
                style={{ color: textColor, fontSize: `${scroll.fontSize}px`, lineHeight: 1.6, textShadow: "0 2px 8px rgba(0,0,0,0.8), 0 0 40px rgba(0,0,0,0.5)" }}>
                {script}
              </div>
            </div>
          </div>
        </div>

        {/* Controls bar */}
        <div className={`fixed bottom-0 left-0 right-0 z-30 transition-all duration-300 ${showSettings ? "max-h-[420px] overflow-y-auto" : "max-h-12"}`}>
          <button onClick={() => setShowSettings((s) => !s)} className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black/60 hover:bg-black/80 text-white/70 hover:text-white rounded-t-lg px-4 py-1 text-xs flex items-center gap-1 backdrop-blur-sm transition-colors">
            <Settings className="w-3 h-3" />{showSettings ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          </button>

          {showSettings && (
            <div className="bg-black/80 backdrop-blur-md border-t border-white/10 p-4 space-y-4">
              {/* Script input */}
              {!scroll.isPlaying && (
                <div className="flex gap-2">
                  <Textarea value={script} onChange={(e) => setScript(e.target.value)} placeholder="Paste your script here..." className="bg-white/10 border-white/20 text-white placeholder:text-white/40 text-sm resize-none h-20" />
                  <div className="flex flex-col gap-1">
                    <Button variant="outline" size="sm" onClick={pasteFromClipboard} className="border-white/20 text-white hover:bg-white/10 text-xs"><Clipboard className="w-3 h-3 mr-1" />Paste</Button>
                    <Select onOpenChange={(open) => { if (open && savedScripts.length === 0) loadStoredScripts(); }}
                      onValueChange={(val) => { const found = savedScripts.find((s) => s.name === val); if (found) { setScript(found.content); scroll.resetScroll(); toast({ title: "Script loaded" }); } }}>
                      <SelectTrigger className="w-[200px] bg-white/10 border-white/20 text-white text-xs h-8"><FileText className="w-3 h-3 mr-1 shrink-0" /><SelectValue placeholder="Load script..." /></SelectTrigger>
                      <SelectContent className="bg-background border-border">
                        {loadingScripts ? <div className="flex items-center justify-center py-3"><Loader2 className="w-4 h-4 animate-spin text-muted-foreground" /></div>
                          : savedScripts.length === 0 ? <div className="px-3 py-2 text-xs text-muted-foreground">No scripts found</div>
                          : savedScripts.map((s) => <SelectItem key={s.name} value={s.name} className="text-xs">{s.isUserSaved ? "📝" : "📄"} {s.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={saveScript} disabled={!script.trim() || script === DEFAULT_SCRIPT} className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"><Save className="w-3 h-3 mr-1" />Save</Button>
                  </div>
                </div>
              )}

              {/* Flow mode + Remote control */}
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <FlowModePanel
                  isListening={flow.isListening} supported={flow.supported}
                  matched={flow.matchedIndex} total={flow.totalWords}
                  onToggle={flow.toggle} error={flow.error}
                />
                <RemotePanel
                  pairCode={remote.pairCode} connected={remote.connected} role={remote.role}
                  onStartHost={remote.startHost} onStop={remote.stop}
                />
                <Button onClick={() => setShowLibrary(s => !s)} variant="outline" size="sm"
                  className="border-white/20 text-white hover:bg-white/10 text-xs">
                  <FileText className="w-3 h-3 mr-1" /> Library
                </Button>
                <Button onClick={() => setShowHowTo(s => !s)} variant="outline" size="sm"
                  className="border-amber-300/40 text-amber-200 hover:bg-amber-300/10 text-xs">
                  <HelpCircle className="w-3 h-3 mr-1" /> How to use
                </Button>
                <Button onClick={() => setShowInstall(s => !s)} variant="outline" size="sm"
                  className="border-teal-300/40 text-teal-200 hover:bg-teal-300/10 text-xs">
                  <Download className="w-3 h-3 mr-1" /> Install as App
                </Button>
                <Button
                  onClick={async () => {
                    if (pip.isOpen) { pip.close(); return; }
                    // Chrome blocks Document PiP inside iframes (Lovable preview panel).
                    if (window.self !== window.top) {
                      window.open(window.location.href, "_blank", "noopener");
                      toast({
                        title: "Open in its own tab first",
                        description: "Float on Top is blocked inside the preview panel. I opened the teleprompter in a new tab, click Pop Out there.",
                        duration: 9000,
                      });
                      return;
                    }
                    if (!pip.supported) {
                      toast({ title: "Not supported", description: "Pop-out window needs Chrome, Edge, or Brave on desktop.", variant: "destructive" });
                      return;
                    }
                    if (!script.trim()) {
                      toast({ title: "Add a script first", description: "Paste or load a script, then pop it out.", variant: "destructive" });
                      return;
                    }
                    try {
                      await pip.open({ script, fontSize: scroll.fontSize, speed: scroll.speed, textColor, bgOpacity: pip.bgOpacity });
                      toast({
                        title: "Pop-out opened ✨",
                        description: "It floats above ALL OS windows. Use the Fade slider (top-left of the pop-out, or here on this page) to dial the backdrop, then press Play.",
                        duration: 9000,
                      });
                    } catch (e: any) {
                      toast({ title: "Could not open pop-out", description: e?.message || "Try again from a desktop Chrome, Edge, or Brave window.", variant: "destructive" });
                    }
                  }}
                  variant="outline" size="sm"
                  className="border-fuchsia-300/40 text-fuchsia-200 hover:bg-fuchsia-300/10 text-xs"
                  title="Float the teleprompter on top of any window (Zoom, Loom, Skool, OBS)"
                >
                  <PictureInPicture2 className="w-3 h-3 mr-1" /> {pip.isOpen ? "Close Pop-Out" : "Pop Out (Float on Top)"}
                </Button>
                <div
                  className="flex items-center gap-2 rounded-md border border-white/20 bg-white/5 px-2 py-1"
                  title="Backdrop fade for the pop-out overlay (0% = most see-through)"
                >
                  <span className="text-[10px] uppercase tracking-wide text-white/60">Fade</span>
                  <input
                    type="range" min={0} max={100} step={5}
                    value={pip.bgOpacity}
                    onChange={(e) => pip.setFade(Number(e.target.value))}
                    className="w-24 accent-amber-500"
                    aria-label="Pop-out backdrop fade"
                  />
                  <span className="text-[10px] text-white/70 w-8 text-right">{pip.bgOpacity}%</span>
                </div>
                <Button
                  onClick={() => setShowChroma((s) => !s)}
                  variant="outline" size="sm"
                  className="border-emerald-300/40 text-emerald-200 hover:bg-emerald-300/10 text-xs"
                  title="Preview and configure the chroma-key backdrop for OBS or Zoom"
                >
                  <Wand2 className="w-3 h-3 mr-1" /> Chroma Key
                </Button>

                <Button
                  onClick={() => {
                    const w = window.open("/teleprompter?popout=1", "teleprompter_popup",
                      "popup=yes,width=520,height=360,left=100,top=100,alwaysRaised=yes");
                    if (!w) { toast({ title: "Popup blocked", description: "Allow popups for this site, then try again.", variant: "destructive" }); return; }
                    toast({ title: "Popup window opened", description: "Drag it over your Skool/Zoom window. Tip: right-click the tab bar > 'Always on top' in Brave/Arc." });
                  }}
                  variant="outline" size="sm"
                  className="border-cyan-300/40 text-cyan-200 hover:bg-cyan-300/10 text-xs"
                  title="Opens teleprompter in a separate window you can drag over Skool"
                >
                  <Maximize className="w-3 h-3 mr-1" /> New Window
                </Button>
                <Button
                  onClick={() => {
                    const w = window.open("/admin/screendrop/popout", "screendrop_popup",
                      "popup=yes,width=520,height=720,left=620,top=80,alwaysRaised=yes");
                    if (!w) { toast({ title: "Popup blocked", description: "Allow popups for this site, then try again.", variant: "destructive" }); return; }
                    toast({ title: "ScreenDrop opened", description: "Floating recorder window. Pair it with the teleprompter pop-out to record while you read." });
                  }}
                  variant="outline" size="sm"
                  className="border-pink-300/40 text-pink-200 hover:bg-pink-300/10 text-xs"
                  title="Open ScreenDrop recorder in a floating window alongside the teleprompter"
                >
                  <Circle className="w-3 h-3 mr-1 fill-pink-400 text-pink-400" /> Record (ScreenDrop)
                </Button>
              </div>

              {showHowTo && <TeleprompterHowTo onClose={() => setShowHowTo(false)} />}
              {showInstall && <TeleprompterInstall onClose={() => setShowInstall(false)} />}
              {showChroma && (
                <ChromaKeyPanel
                  mode={pip.bgMode}
                  strength={pip.chromaStrength}
                  fade={pip.bgOpacity}
                  onModeChange={(m: ChromaMode) => {
                    pip.setBgMode(m);
                    toast({
                      title: m === "dim" ? "Dim backdrop" : `${m[0].toUpperCase() + m.slice(1)} key applied`,
                      description: m === "dim"
                        ? "The pop-out uses a dark fade instead of a key colour."
                        : `In OBS/Zoom set the Chroma Key colour to ${m}.`,
                    });
                  }}
                  onStrengthChange={pip.setChromaStrength}
                />
              )}


              {showLibrary && (
                <LibraryPanel
                  folders={library.folders} scripts={library.scripts}
                  loading={library.loading} authed={library.authed}
                  selectedScript={selectedScript}
                  onSelect={(s) => { setScript(s.content); setSelectedScript(s); scroll.resetScroll(); flow.resetCursor(); library.touchUsed(s.id); toast({ title: `Loaded "${s.title}"` }); }}
                  onCreateFolder={library.createFolder}
                  onDeleteFolder={library.deleteFolder}
                  onSaveCurrent={async (title, folderId) => { await library.saveScript({ title, content: script, folder_id: folderId }); }}
                  onDeleteScript={async (id) => { await library.deleteScript(id); if (selectedScript?.id === id) setSelectedScript(null); }}
                  onClose={() => setShowLibrary(false)}
                />
              )}

              {/* Main controls */}
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <Button onClick={scroll.handlePlayPause} size="sm" className="bg-accent hover:bg-accent/80 text-white min-w-[100px]">
                  {scroll.isPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}{scroll.isPlaying ? "Pause" : "Play"}
                </Button>
                <div className="flex flex-col gap-0.5">
                  <Button onClick={() => scroll.nudgeScroll("up")} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 h-6 w-8 p-0"><ChevronUp className="w-4 h-4" /></Button>
                  <Button onClick={() => scroll.nudgeScroll("down")} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10 h-6 w-8 p-0"><ChevronDown className="w-4 h-4" /></Button>
                </div>
                <Button onClick={scroll.resetScroll} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10"><RotateCcw className="w-4 h-4" /></Button>
                <div className="flex items-center gap-2 text-white/70 text-xs"><span>Speed</span><Slider value={[scroll.speed]} onValueChange={([v]) => scroll.setSpeed(v)} min={1} max={10} step={1} className="w-24" /><span className="w-4 text-center">{scroll.speed}</span></div>
                <div className="flex items-center gap-2 text-white/70 text-xs"><Type className="w-3 h-3" /><Slider value={[scroll.fontSize]} onValueChange={([v]) => scroll.setFontSize(v)} min={18} max={72} step={2} className="w-24" /><span className="w-6 text-center">{scroll.fontSize}</span></div>
                <div className="flex items-center gap-1.5 text-white/70 text-xs"><span>Color</span><input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="w-6 h-6 rounded cursor-pointer border border-white/20 bg-transparent p-0" /></div>

                <div className="h-6 w-px bg-white/20" />
                <Button onClick={camera.toggleCamera} variant="outline" size="sm" className={`border-white/20 hover:bg-white/10 text-xs ${camera.cameraOn ? "text-green-400 border-green-400/40" : "text-white"}`}>
                  {camera.cameraOn ? <Camera className="w-4 h-4 mr-1" /> : <CameraOff className="w-4 h-4 mr-1" />}{camera.cameraOn ? "Cam On" : "Cam Off"}
                </Button>

                {camera.cameraOn && (
                  <>
                    <Button onClick={() => camera.setMirrorCamera((m) => !m)} variant="outline" size="sm" className={`border-white/20 hover:bg-white/10 text-xs ${camera.mirrorCamera ? "text-accent" : "text-white"}`}><FlipHorizontal className="w-4 h-4" /></Button>
                    <div className="flex items-center gap-2 text-white/70 text-xs"><span>Opacity</span><Slider value={[camera.cameraOpacity]} onValueChange={([v]) => camera.setCameraOpacity(v)} min={10} max={100} step={5} className="w-20" /><span className="w-6 text-center">{camera.cameraOpacity}%</span></div>
                  </>
                )}

                <div className="h-6 w-px bg-white/20" />
                {camera.cameraOn && (
                  <Button onClick={camera.isRecording ? camera.stopRecording : camera.beginRecordingCountdown} size="sm"
                    className={`min-w-[132px] text-xs ${camera.isRecording ? "bg-red-600 hover:bg-red-700 text-white animate-pulse" : camera.recordingCountdown !== null ? "bg-muted text-foreground border border-border hover:bg-muted/80" : "bg-red-500/80 hover:bg-red-500 text-white"}`}>
                    {camera.isRecording ? <><Square className="w-3 h-3 mr-1 fill-current" />Stop {camera.formatTime(camera.recordingTime)}</>
                      : camera.recordingCountdown !== null ? <><Square className="w-3 h-3 mr-1" />Start in 00:0{camera.recordingCountdown}</>
                      : <><Circle className="w-3 h-3 mr-1 fill-current" />Record</>}
                  </Button>
                )}

                {camera.recordedUrl && !camera.isRecording && (
                  <>
                    <a href={camera.recordedUrl} download={`recording-${Date.now()}.webm`}>
                      <Button size="sm" variant="outline" className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"><Download className="w-3 h-3 mr-1" />Download</Button>
                    </a>
                    <Button size="sm" variant="outline" disabled={camera.isUploading || !!camera.cloudUrl} onClick={camera.uploadToCloud} className="border-accent/40 text-accent hover:bg-accent/10 text-xs">
                      {camera.isUploading ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" />Uploading...</> : camera.cloudUrl ? <><Cloud className="w-3 h-3 mr-1" />Saved</> : <><Upload className="w-3 h-3 mr-1" />Save to Cloud</>}
                    </Button>
                    <Button size="sm" variant="outline" disabled={camera.isCorrectingGaze || !!camera.correctedVideoUrl} onClick={camera.correctEyeGaze} className="border-purple-400/40 text-purple-400 hover:bg-purple-400/10 text-xs">
                      {camera.isCorrectingGaze ? <><Loader2 className="w-3 h-3 mr-1 animate-spin" />{camera.gazeProgress}%</> : camera.correctedVideoUrl ? <><Eye className="w-3 h-3 mr-1" />Corrected</> : <><Eye className="w-3 h-3 mr-1" />Eye Correct</>}
                    </Button>
                    {camera.correctedVideoUrl && (
                      <a href={camera.correctedVideoUrl} download target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="outline" className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-xs"><Download className="w-3 h-3 mr-1" />Corrected Video</Button>
                      </a>
                    )}
                  </>
                )}

                <div className="h-6 w-px bg-white/20" />
                <Button onClick={recordings.loadCloudRecordings} variant="outline" size="sm" disabled={recordings.loadingRecordings} className="border-blue-400/40 text-blue-400 hover:bg-blue-400/10 text-xs">
                  {recordings.loadingRecordings ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Cloud className="w-3 h-3 mr-1" />}My Recordings
                </Button>
                <Button onClick={toggleFullscreen} variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </Button>
              </div>

              {/* Cloud recordings panel */}
              {recordings.showRecordings && (
                <div className="bg-white/5 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-white/80 text-xs font-semibold flex items-center gap-1"><Cloud className="w-3 h-3" /> Cloud Recordings</h3>
                    <Button variant="ghost" size="sm" onClick={() => { recordings.setShowRecordings(false); recordings.setPlayingRecording(null); }} className="text-white/50 text-xs h-6 px-2">Close</Button>
                  </div>
                  {recordings.cloudRecordings.length === 0 ? (
                    <p className="text-white/40 text-xs text-center py-2">No recordings found.</p>
                  ) : (
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {recordings.cloudRecordings.map((rec) => (
                        <div key={rec.name} className="flex items-center gap-2 bg-white/5 rounded-md p-2">
                          <div className="flex-1 min-w-0">
                            {recordings.editingName === rec.name ? (
                              <div className="flex items-center gap-1">
                                <Input value={recordings.newName} onChange={(e) => recordings.setNewName(e.target.value)}
                                  onKeyDown={(e) => { if (e.key === "Enter") recordings.renameCloudRecording(rec.name, recordings.newName); if (e.key === "Escape") recordings.setEditingName(null); }}
                                  className="h-6 text-xs bg-white/10 border-white/20 text-white px-1" autoFocus />
                                <button onClick={() => recordings.renameCloudRecording(rec.name, recordings.newName)} className="text-green-400 hover:text-green-300 p-0.5"><Check className="w-3 h-3" /></button>
                              </div>
                            ) : <p className="text-white/70 text-xs truncate">{rec.name}</p>}
                            {rec.created && <p className="text-white/30 text-[10px]">{new Date(rec.created).toLocaleString()}</p>}
                          </div>
                          {recordings.editingName !== rec.name && (
                            <button onClick={() => { recordings.setEditingName(rec.name); recordings.setNewName(rec.name.replace(/\.[^.]+$/, "")); }} className="text-white/40 hover:text-white/70 p-1 transition-colors"><Pencil className="w-3 h-3" /></button>
                          )}
                          <Button size="sm" variant="outline" onClick={() => recordings.setPlayingRecording(recordings.playingRecording === rec.signedUrl ? null : rec.signedUrl)} className="border-white/20 text-white hover:bg-white/10 text-[10px] h-6 px-2">
                            {recordings.playingRecording === rec.signedUrl ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                          </Button>
                          <a href={rec.signedUrl} download={rec.name} target="_blank" rel="noopener noreferrer">
                            <Button size="sm" variant="outline" className="border-green-400/40 text-green-400 hover:bg-green-400/10 text-[10px] h-6 px-2"><Download className="w-3 h-3" /></Button>
                          </a>
                          <button onClick={() => recordings.deleteCloudRecording(rec.name)} className="text-red-400/60 hover:text-red-400 hover:bg-red-400/10 rounded p-1 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {recordings.playingRecording && <video src={recordings.playingRecording} controls autoPlay className="w-full max-h-40 rounded-md mt-2" />}
                </div>
              )}

              {(pasteError || camera.cameraError) && <p className="text-red-300 text-[11px] text-center">{pasteError || camera.cameraError}</p>}
              <p className="text-white/30 text-[10px] text-center">Space: Play/Pause | Up/Down: Speed | R: Reset | F: Fullscreen</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Teleprompter;
