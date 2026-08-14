import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PosLowerThird } from "@/hooks/usePosShowFlow";

export type LowerThirdTemplate = "bar" | "glass" | "block" | "minimal" | "spotlight";

export const LOWER_THIRD_TEMPLATES: {
  value: LowerThirdTemplate;
  label: string;
  hint: string;
}[] = [
  { value: "bar", label: "Broadcast Bar", hint: "Dark bar, accent edge. Newsroom clean." },
  { value: "glass", label: "Glass Card", hint: "Frosted panel with an accent underline." },
  { value: "block", label: "Bold Block", hint: "Accent slab behind the name. Loud and modern." },
  { value: "minimal", label: "Minimal Line", hint: "No box. Just type, shadow, and a thin rule." },
  { value: "spotlight", label: "Spotlight", hint: "Soft dark wash with an accent name." },
];

export const LOWER_THIRD_ACCENTS: { value: string; label: string }[] = [
  { value: "#F5B301", label: "Gold" },
  { value: "#14B8A6", label: "Teal" },
  { value: "#F59E0B", label: "Amber" },
  { value: "#3B82F6", label: "Blue" },
  { value: "#EF4444", label: "Red" },
  { value: "#FFFFFF", label: "White" },
];

export const DEFAULT_ACCENT: Record<"host" | "guest", string> = {
  host: "#F5B301",
  guest: "#14B8A6",
};

/**
 * Live preview of a lower third card, matching what the render worker burns
 * into the video. Colors are data-driven so they use inline styles.
 */
export function LowerThirdPreview({
  template,
  accent,
  name,
  subtitle,
  className,
}: {
  template: LowerThirdTemplate;
  accent: string;
  name: string;
  subtitle?: string;
  className?: string;
}) {
  const displayName = name?.trim() || "Guest Name";
  const displaySub = subtitle?.trim() || "Title, Company";

  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-md",
        className,
      )}
      style={{ background: "linear-gradient(140deg,#20303f 0%,#0f1a24 60%,#1b2b38 100%)" }}
    >
      {/* faux subject silhouette so the card reads against footage */}
      <div
        className="absolute bottom-0 right-[12%] h-[62%] w-[26%] rounded-t-full"
        style={{ background: "rgba(255,255,255,0.08)" }}
      />

      {template === "spotlight" && (
        <div
          className="absolute inset-x-0 bottom-0 h-[52%]"
          style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8), rgba(0,0,0,0))" }}
        />
      )}

      <div className="absolute bottom-[12%] left-[7%] right-[18%]">
        {template === "bar" && (
          <div className="flex overflow-hidden rounded-[2px]" style={{ background: "rgba(8,12,18,0.82)" }}>
            <div style={{ background: accent, width: 5 }} />
            <div className="px-2 py-1.5">
              <p className="text-[11px] font-bold leading-tight tracking-wide" style={{ color: "#fff" }}>
                {displayName}
              </p>
              <p className="text-[8px] leading-tight" style={{ color: "rgba(255,255,255,0.75)" }}>
                {displaySub}
              </p>
            </div>
          </div>
        )}

        {template === "glass" && (
          <div
            className="rounded-md px-2.5 py-1.5 backdrop-blur"
            style={{
              background: "rgba(255,255,255,0.14)",
              boxShadow: `inset 0 -2px 0 0 ${accent}`,
              border: "1px solid rgba(255,255,255,0.22)",
            }}
          >
            <p className="text-[11px] font-semibold leading-tight" style={{ color: "#fff" }}>
              {displayName}
            </p>
            <p className="text-[8px] uppercase leading-tight tracking-[0.14em]" style={{ color: accent }}>
              {displaySub}
            </p>
          </div>
        )}

        {template === "block" && (
          <div className="inline-block">
            <p
              className="inline-block px-2 py-1 text-[11px] font-extrabold uppercase leading-none tracking-tight"
              style={{ background: accent, color: "#0b1118" }}
            >
              {displayName}
            </p>
            <p
              className="mt-[3px] inline-block px-2 py-[3px] text-[8px] font-medium leading-none"
              style={{ background: "rgba(8,12,18,0.88)", color: "#fff" }}
            >
              {displaySub}
            </p>
          </div>
        )}

        {template === "minimal" && (
          <div>
            <p
              className="text-[12px] font-semibold leading-tight"
              style={{ color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.85)" }}
            >
              {displayName}
            </p>
            <div className="my-[3px]" style={{ background: accent, height: 2, width: 26 }} />
            <p className="text-[8px] leading-tight" style={{ color: "rgba(255,255,255,0.85)", textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}>
              {displaySub}
            </p>
          </div>
        )}

        {template === "spotlight" && (
          <div>
            <p className="text-[13px] font-bold leading-tight" style={{ color: accent }}>
              {displayName}
            </p>
            <p className="text-[8px] uppercase leading-tight tracking-[0.18em]" style={{ color: "rgba(255,255,255,0.9)" }}>
              {displaySub}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Template + accent chooser for a single lower third card. */
export function LowerThirdDesigner({
  card,
  onChange,
}: {
  card: PosLowerThird;
  onChange: (changes: Partial<PosLowerThird>) => void;
}) {
  const template = (card.template ?? "bar") as LowerThirdTemplate;
  const accent = card.accent ?? DEFAULT_ACCENT[card.role];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {LOWER_THIRD_TEMPLATES.map((t) => {
          const active = t.value === template;
          return (
            <button
              key={t.value}
              type="button"
              onClick={() => onChange({ template: t.value })}
              className={cn(
                "group relative rounded-lg border p-1.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md",
                active ? "border-primary ring-2 ring-primary/40" : "border-border",
              )}
              aria-pressed={active}
            >
              <LowerThirdPreview
                template={t.value}
                accent={accent}
                name={card.name}
                subtitle={card.subtitle}
              />
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <span className="text-[11px] font-medium">{t.label}</span>
                {active && <Check className="h-3.5 w-3.5 text-primary" />}
              </div>
              <p className="text-[10px] leading-tight text-muted-foreground">{t.hint}</p>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Accent</span>
        {LOWER_THIRD_ACCENTS.map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.label}
            aria-label={c.label}
            onClick={() => onChange({ accent: c.value })}
            className={cn(
              "h-6 w-6 rounded-full border transition-transform hover:scale-110",
              accent.toLowerCase() === c.value.toLowerCase() ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "",
            )}
            style={{ background: c.value }}
          />
        ))}
      </div>
    </div>
  );
}
