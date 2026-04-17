import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Chrome, Smartphone, Monitor, X, CheckCircle2, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Props { onClose: () => void; }

const STEPS_PWA = [
  "Open https://www.coachlyman.com/teleprompter in Chrome.",
  "Click the install icon in the address bar (or ⋮ menu → Cast, save, and share → Install page as app).",
  "The Teleprompter now opens like a native app from your taskbar or dock.",
];

const STEPS_EXT = [
  "Click Download Extension below.",
  "Unzip the file (right-click → Extract All on Windows, or double-click on Mac).",
  "Open chrome://extensions in Chrome, Edge, Brave, or any Chromium browser.",
  "Toggle Developer mode on (top-right corner).",
  "Click Load unpacked and select the unzipped folder.",
  "Pin the CoachLyman icon to your toolbar — one click opens the Teleprompter.",
];

export function TeleprompterInstall({ onClose }: Props) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const downloadExtension = () => {
    fetch("/coachlyman-teleprompter.zip")
      .then((res) => {
        if (!res.ok) throw new Error(`Download failed (${res.status})`);
        return res.blob();
      })
      .then((blob) => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = "coachlyman-teleprompter.zip";
        a.click();
        URL.revokeObjectURL(a.href);
        toast({ title: "Extension downloaded", description: "Follow steps 2-6 to install." });
      })
      .catch((err) => toast({ title: "Download failed", description: err.message, variant: "destructive" }));
  };

  const copyUrl = () => {
    navigator.clipboard.writeText("chrome://extensions");
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4 text-teal-300" />
          <h3 className="text-white text-sm font-semibold">Install on your device</h3>
        </div>
        <Button onClick={onClose} size="sm" variant="ghost" className="h-7 w-7 p-0 text-white/50 hover:text-white">
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* PWA install */}
        <div className="bg-teal-500/5 border border-teal-400/20 rounded-md p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Monitor className="w-4 h-4 text-teal-300" />
            <h4 className="text-teal-200 text-xs font-semibold uppercase tracking-wider">Option A: Install as App</h4>
          </div>
          <p className="text-white/60 text-[11px]">Fastest. Works on desktop and mobile. No download needed.</p>
          <ol className="space-y-1.5 mt-2">
            {STEPS_PWA.map((s, i) => (
              <li key={i} className="text-white/70 text-[11px] leading-relaxed flex gap-2">
                <span className="text-teal-300 font-bold shrink-0">{i + 1}.</span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-1.5 text-teal-300 text-[10px] mt-2">
            <CheckCircle2 className="w-3 h-3" /> Opens fullscreen, appears in dock or Start menu.
          </div>
        </div>

        {/* Chrome extension */}
        <div className="bg-amber-500/5 border border-amber-400/20 rounded-md p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Chrome className="w-4 h-4 text-amber-300" />
            <h4 className="text-amber-200 text-xs font-semibold uppercase tracking-wider">Option B: Chrome Extension</h4>
          </div>
          <p className="text-white/60 text-[11px]">One-click toolbar button. Opens prompter, remote, or ERP.</p>

          <Button onClick={downloadExtension} size="sm" className="w-full bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs h-8 mt-1">
            <Download className="w-3.5 h-3.5 mr-1.5" /> Download Extension (.zip)
          </Button>

          <ol className="space-y-1.5 mt-2">
            {STEPS_EXT.map((s, i) => (
              <li key={i} className="text-white/70 text-[11px] leading-relaxed flex gap-2">
                <span className="text-amber-300 font-bold shrink-0">{i + 1}.</span>
                <span>
                  {s.includes("chrome://extensions") ? (
                    <>
                      Open{" "}
                      <button onClick={copyUrl} className="inline-flex items-center gap-1 bg-amber-500/20 hover:bg-amber-500/30 px-1.5 py-0.5 rounded text-amber-200 font-mono text-[10px]">
                        chrome://extensions {copied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                      </button>{" "}
                      in Chrome, Edge, Brave, or any Chromium browser.
                    </>
                  ) : s}
                </span>
              </li>
            ))}
          </ol>
          <div className="flex items-center gap-1.5 text-amber-300 text-[10px] mt-2">
            <Smartphone className="w-3 h-3" /> Works in Chrome, Edge, Brave, Arc, and Opera.
          </div>
        </div>
      </div>

      <p className="text-white/30 text-[10px] text-center">
        Mobile install: open the site in Chrome on Android or Safari on iOS, then tap Share → Add to Home Screen.
      </p>
    </div>
  );
}
