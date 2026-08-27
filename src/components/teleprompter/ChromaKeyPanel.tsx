import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Wand2 } from "lucide-react";

export type ChromaMode = "dim" | "green" | "magenta" | "blue";

interface Props {
  mode: string;
  strength: number;
  fade: number;
  onModeChange: (mode: ChromaMode) => void;
  onStrengthChange: (value: number) => void;
}

const KEYS: Record<Exclude<ChromaMode, "dim">, {
  label: string;
  hex: string;
  obsColor: string;
  similarity: number;
  smoothness: number;
  spill: number;
  note: string;
}> = {
  green: {
    label: "Green key",
    hex: "#00b140",
    obsColor: "Green",
    similarity: 400,
    smoothness: 80,
    spill: 100,
    note: "Best all-round choice. Avoid if you wear green or sit in front of plants.",
  },
  magenta: {
    label: "Magenta key",
    hex: "#ff00ff",
    obsColor: "Magenta",
    similarity: 380,
    smoothness: 70,
    spill: 90,
    note: "Great when your background or clothing is green or blue.",
  },
  blue: {
    label: "Blue key",
    hex: "#0047bb",
    obsColor: "Blue",
    similarity: 420,
    smoothness: 90,
    spill: 110,
    note: "Use for warm-lit rooms. Avoid with blue shirts or blue LED lighting.",
  },
};

export function ChromaKeyPanel({ mode, strength, fade, onModeChange, onStrengthChange }: Props) {
  const active = mode !== "dim" ? KEYS[mode as Exclude<ChromaMode, "dim">] : null;
  const previewBg = active ? active.hex : `rgba(0,0,0,${fade / 100})`;
  const previewFilter = active
    ? `saturate(${strength}%) brightness(${60 + strength * 0.4}%)`
    : "none";

  return (
    <Card className="border-fuchsia-300/30 bg-white/5 p-4 space-y-4">
      <div className="flex items-center gap-2">
        <Wand2 className="w-4 h-4 text-fuchsia-300" />
        <h3 className="text-sm font-semibold text-white">Chroma key studio</h3>
      </div>

      {/* One-click presets */}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm" variant={mode === "dim" ? "default" : "outline"}
          className={mode === "dim" ? "text-xs" : "text-xs border-white/20 text-white hover:bg-white/10"}
          onClick={() => onModeChange("dim")}
        >
          Dim (no key)
        </Button>
        {(Object.keys(KEYS) as Array<Exclude<ChromaMode, "dim">>).map((k) => (
          <Button
            key={k} size="sm"
            variant={mode === k ? "default" : "outline"}
            className={mode === k ? "text-xs" : "text-xs border-white/20 text-white hover:bg-white/10"}
            style={mode === k ? { backgroundColor: KEYS[k].hex, color: "#fff" } : { borderColor: `${KEYS[k].hex}80` }}
            onClick={() => onModeChange(k)}
          >
            {KEYS[k].label}
          </Button>
        ))}
      </div>

      {/* Live preview: before / after */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-wide text-white/50">Pop-out as it looks now</p>
          <div className="relative h-32 overflow-hidden rounded-md border border-white/15">
            <div className="absolute inset-0" style={{ background: previewBg, filter: previewFilter }} />
            <div className="absolute inset-0 flex items-center justify-center px-3 text-center text-sm font-semibold text-white"
              style={{ textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>
              Your script text rides on top of this backdrop.
            </div>
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] uppercase tracking-wide text-white/50">
            {active ? "After keying in OBS / Zoom" : "Dim mode stays visible on camera"}
          </p>
          <div
            className="relative h-32 overflow-hidden rounded-md border border-white/15"
            style={{ background: "linear-gradient(135deg,#1e293b 0%,#334155 45%,#0f172a 100%)" }}
          >
            {!active && <div className="absolute inset-0" style={{ background: previewBg }} />}
            <div className="absolute inset-0 flex items-center justify-center px-3 text-center text-sm font-semibold text-white"
              style={{ textShadow: "0 2px 10px rgba(0,0,0,0.95)" }}>
              Your script text rides on top of this backdrop.
            </div>
          </div>
        </div>
      </div>

      {/* Fade-to-chroma intensity */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-[11px] uppercase tracking-wide text-white/60" htmlFor="chroma-strength">
            Fade to chroma intensity
          </label>
          <span className="text-xs text-white/70">{strength}%</span>
        </div>
        <input
          id="chroma-strength" type="range" min={40} max={100} step={5}
          value={strength}
          disabled={!active}
          onChange={(e) => onStrengthChange(Number(e.target.value))}
          className="w-full accent-fuchsia-500 disabled:opacity-40"
        />
        <p className="text-[11px] text-white/50">
          100% is a pure key colour and removes cleanest. Lower it if spill removal starts eating the
          edges of your letters. Text legibility is unaffected because the text sits above the backdrop.
        </p>
      </div>

      {/* Step-by-step guide */}
      {active && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-white/15 bg-black/30 p-3">
            <p className="text-xs font-semibold text-white">OBS Studio</p>
            <ol className="mt-1 list-decimal space-y-1 pl-4 text-[11px] text-white/70">
              <li>Sources, plus, Window Capture, pick the Teleprompter pop-out window.</li>
              <li>Right-click the source, Filters, plus under Effect Filters, Chroma Key.</li>
              <li>Key Color Type: <span className="text-white">{active.obsColor}</span>.</li>
              <li>Similarity <span className="text-white">{active.similarity}</span>, Smoothness{" "}
                <span className="text-white">{active.smoothness}</span>, Spill Reduction{" "}
                <span className="text-white">{active.spill}</span>.</li>
              <li>Drag the source above your camera, then resize and position the text.</li>
            </ol>
            <p className="mt-2 text-[11px] text-white/50">{active.note}</p>
          </div>
          <div className="rounded-md border border-white/15 bg-black/30 p-3">
            <p className="text-xs font-semibold text-white">Zoom</p>
            <ol className="mt-1 list-decimal space-y-1 pl-4 text-[11px] text-white/70">
              <li>In OBS, click Start Virtual Camera.</li>
              <li>Zoom, Settings, Video, Camera: OBS Virtual Camera.</li>
              <li>Or without OBS: Zoom, Settings, Background and Effects, then choose
                <span className="text-white"> I have a green screen</span> and pick the{" "}
                <span className="text-white">{active.obsColor.toLowerCase()}</span> swatch from the pop-out backdrop.</li>
              <li>Share the pop-out window only if you want guests to read along; otherwise keep it local.</li>
            </ol>
            <p className="mt-2 text-[11px] text-white/50">
              Reminder: select <span className="text-white">{active.obsColor}</span> as your key colour in the app you are using.
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
