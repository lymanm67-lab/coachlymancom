import { useMemo, useState, useCallback, KeyboardEvent } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Search, X, LucideIcon } from "lucide-react";

/**
 * Pillar-aware accent classes. Maps to existing brand pillar tokens
 * (Sacred Greeks = amber, DODD = teal, Coaching = gold).
 * Falls back to muted neutral for unknown pillars.
 */
const PILLAR_CLASSES: Record<string, { text: string; border: string; bg: string; glow: string }> = {
  faith:      { text: "text-amber-400",    border: "border-amber-500/40",    bg: "bg-amber-500/5",    glow: "shadow-[0_0_24px_-8px_hsl(var(--primary)/0.4)]" },
  amber:      { text: "text-amber-400",    border: "border-amber-500/40",    bg: "bg-amber-500/5",    glow: "" },
  compliance: { text: "text-teal-400",     border: "border-teal-500/40",     bg: "bg-teal-500/5",     glow: "" },
  teal:       { text: "text-teal-400",     border: "border-teal-500/40",     bg: "bg-teal-500/5",     glow: "" },
  coaching:   { text: "text-yellow-400",   border: "border-yellow-500/40",   bg: "bg-yellow-500/5",   glow: "" },
  gold:       { text: "text-yellow-400",   border: "border-yellow-500/40",   bg: "bg-yellow-500/5",   glow: "" },
  neutral:    { text: "text-muted-foreground", border: "border-border",      bg: "bg-muted/20",       glow: "" },
};

export type QueryBlockOption = {
  /** Stored value */
  value: string;
  /** Display label (defaults to value) */
  label?: string;
};

export type QueryBlock = {
  /** Unique key; also used in the assembled query token */
  key: string;
  /** Visible label on the chip (e.g., "Location") */
  label: string;
  /** Lucide icon component */
  icon?: LucideIcon;
  /** Pillar accent token; falls back to neutral */
  pillar?: keyof typeof PILLAR_CLASSES;
  /** Predefined options. If omitted, the block prompts for free text. */
  options?: QueryBlockOption[];
  /** Free-text placeholder when options are omitted */
  placeholder?: string;
  /** Short helper text shown at the top of the popover to explain the field */
  description?: string;
};

export type QueryTemplate = {
  label: string;
  /** Pre-filled values keyed by block.key */
  values: Record<string, string>;
};

export type QueryValueMap = Record<string, string>;

interface QueryTerminalProps {
  title?: string;
  subtitle?: string;
  blocks: QueryBlock[];
  templates?: QueryTemplate[];
  /** Controlled values (optional). If omitted, terminal manages its own state. */
  value?: QueryValueMap;
  onChange?: (next: QueryValueMap) => void;
  onSearch: (values: QueryValueMap, queryString: string) => void;
  searchLabel?: string;
  loading?: boolean;
  /** Override the default pillar for the terminal frame accent */
  framePillar?: keyof typeof PILLAR_CLASSES;
}

const buildQueryString = (blocks: QueryBlock[], values: QueryValueMap): string => {
  return blocks
    .filter((b) => values[b.key]?.trim())
    .map((b) => `${b.key}:"${values[b.key].trim()}"`)
    .join(" ");
};

export function QueryTerminal({
  title = "QUERY TERMINAL",
  subtitle = "Add filters to your query",
  blocks,
  templates = [],
  value,
  onChange,
  onSearch,
  searchLabel = "Search",
  loading = false,
  framePillar = "neutral",
}: QueryTerminalProps) {
  const [internal, setInternal] = useState<QueryValueMap>({});
  const values = value ?? internal;

  const setValues = useCallback(
    (next: QueryValueMap) => {
      if (onChange) onChange(next);
      else setInternal(next);
    },
    [onChange]
  );

  const setBlockValue = (key: string, v: string) => {
    const next = { ...values };
    if (v) next[key] = v;
    else delete next[key];
    setValues(next);
  };

  const queryString = useMemo(() => buildQueryString(blocks, values), [blocks, values]);
  const activeCount = Object.keys(values).filter((k) => values[k]?.trim()).length;

  const handleSearch = () => {
    if (!activeCount || loading) return;
    onSearch(values, queryString);
  };

  const handleKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const frame = PILLAR_CLASSES[framePillar] ?? PILLAR_CLASSES.neutral;

  return (
    <Card
      onKeyDown={handleKey}
      tabIndex={-1}
      className={`relative overflow-hidden border ${frame.border} bg-card/60 backdrop-blur-sm`}
    >
      {/* Terminal title bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border/60 bg-muted/30">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
        <span className="ml-3 text-[11px] font-mono tracking-[0.2em] text-muted-foreground">{title}</span>
      </div>

      <div className="p-4 space-y-4">
        <p className="text-sm font-medium text-foreground/90">{subtitle}</p>

        {/* Filter blocks */}
        <div className="grid sm:grid-cols-2 gap-2">
          {blocks.map((b) => (
            <BlockChip
              key={b.key}
              block={b}
              value={values[b.key] ?? ""}
              onChange={(v) => setBlockValue(b.key, v)}
            />
          ))}
        </div>

        {/* Query preview */}
        <div className="pt-2">
          <div className="flex items-center gap-2 mb-2">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-mono tracking-[0.2em] text-muted-foreground">YOUR QUERY</span>
            <span className="h-px flex-1 bg-border" />
          </div>
          <div className="rounded-md border border-border bg-background/60 px-3 py-2.5 min-h-[44px] flex items-center">
            <code className={`text-xs font-mono break-all ${queryString ? "text-foreground" : "text-muted-foreground/60"}`}>
              {queryString || "Click blocks above to build your query…"}
            </code>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-muted-foreground">
            Click blocks or press <kbd className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono">⌘ ⏎</kbd> to search
          </p>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setValues({})}>
                <X className="w-3 h-3 mr-1" /> Clear all
              </Button>
            )}
            <Button onClick={handleSearch} disabled={!activeCount || loading} size="sm" className="min-w-[110px]">
              <Search className="w-3.5 h-3.5 mr-1.5" />
              {loading ? "Searching…" : searchLabel}
            </Button>
          </div>
        </div>

        {/* Quick templates */}
        {templates.length > 0 && (
          <div className="pt-3 border-t border-border/60">
            <p className="text-xs font-medium text-muted-foreground mb-2">Quick templates</p>
            <div className="flex flex-wrap gap-2">
              {templates.map((t) => (
                <button
                  key={t.label}
                  onClick={() => setValues(t.values)}
                  className="text-xs px-3 py-1.5 rounded-md border border-border bg-muted/40 hover:bg-muted hover:border-primary/40 transition-colors flex items-center gap-1.5"
                >
                  <span className="flex gap-0.5">
                    <span className="w-1 h-1 rounded-full bg-amber-400" />
                    <span className="w-1 h-1 rounded-full bg-teal-400" />
                    <span className="w-1 h-1 rounded-full bg-yellow-400" />
                  </span>
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

/* -------------------- Block chip -------------------- */

function BlockChip({
  block,
  value,
  onChange,
}: {
  block: QueryBlock;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const Icon = block.icon;
  const accent = PILLAR_CLASSES[block.pillar ?? "neutral"] ?? PILLAR_CLASSES.neutral;
  const active = !!value;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full text-left px-3 py-2.5 rounded-md border transition-colors flex items-center gap-2
          ${accent.border} ${accent.bg}
          ${active ? "ring-1 ring-primary/40" : "hover:bg-muted/50"}
        `}
      >
        {Icon && <Icon className={`w-3.5 h-3.5 shrink-0 ${accent.text}`} />}
        <span className={`text-xs font-medium ${accent.text}`}>{block.label}</span>
        {active && (
          <span className="ml-auto text-[11px] font-mono text-foreground truncate max-w-[55%]">
            {value}
          </span>
        )}
      </button>

      {open && (
        <BlockEditor
          block={block}
          value={value}
          onChange={(v) => {
            onChange(v);
            if (block.options) setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function BlockEditor({
  block,
  value,
  onChange,
  onClose,
}: {
  block: QueryBlock;
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(value);

  if (block.options) {
    return (
      <div className="absolute z-20 mt-1 left-0 right-0 rounded-md border border-border bg-popover shadow-lg p-1.5 max-h-72 overflow-y-auto">
        {block.description && (
          <p className="text-[11px] leading-snug text-muted-foreground px-2 py-1.5 border-b border-border mb-1">
            {block.description}
          </p>
        )}
        {block.options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`w-full text-left text-xs px-2 py-1.5 rounded hover:bg-muted transition-colors ${
              opt.value === value ? "bg-muted text-foreground" : "text-foreground/90"
            }`}
          >
            {opt.label ?? opt.value}
          </button>
        ))}
        {value && (
          <>
            <div className="my-1 h-px bg-border" />
            <button
              onClick={() => onChange("")}
              className="w-full text-left text-xs px-2 py-1.5 rounded text-muted-foreground hover:bg-muted hover:text-destructive transition-colors"
            >
              Clear selection
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="absolute z-20 mt-1 left-0 right-0 rounded-md border border-border bg-popover shadow-lg p-2">
      {block.description && (
        <p className="text-[11px] leading-snug text-muted-foreground mb-1.5">
          {block.description}
        </p>
      )}
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") { onChange(draft); onClose(); }
          if (e.key === "Escape") onClose();
        }}
        placeholder={block.placeholder ?? "Type a value…"}
        className="w-full text-xs px-2 py-1.5 rounded bg-background border border-border focus:outline-none focus:ring-1 focus:ring-primary/40"
      />
      <div className="flex justify-end gap-1 mt-1.5">
        <Button size="sm" variant="ghost" onClick={onClose}>Cancel</Button>
        <Button size="sm" onClick={() => { onChange(draft); onClose(); }}>Set</Button>
      </div>
    </div>
  );
}
