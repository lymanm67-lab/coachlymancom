import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink, MousePointerClick, Pencil, RotateCcw, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";
import {
  ROLE_UTM_CONTENT,
  DEFAULT_UTM_CONTENT,
  getUtmContentForRole,
  getRoleUtmOverrides,
  setRoleUtmOverrides,
  clearRoleUtmOverrides,
  ROLE_UTM_OVERRIDES_EVENT,
  buildCtaUrl,
} from "@/components/erp/ctaUrl";

interface CtaUrlPreviewProps {
  /**
   * Either a fully-built URL, OR a raw URL that should be re-built whenever
   * the override mapping changes. Pass `rebuild` to opt into reactive rebuilding.
   */
  url: string;
  /** When true, treat `url` as raw input and re-call buildCtaUrl on overrides change. */
  rebuild?: { role?: string | null; campaign?: string; source?: string; medium?: string };
  /** Role used to compute utm_content; shown in the preview header */
  role?: string;
  ariaLabel: string;
  describedById: string;
}

/** Subscribe to override changes (same-tab CustomEvent + cross-tab storage events). */
function useOverridesVersion(): number {
  const [version, setVersion] = useState(0);
  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(ROLE_UTM_OVERRIDES_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(ROLE_UTM_OVERRIDES_EVENT, bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  return version;
}

export function CtaUrlPreview({ url, rebuild, role = "admin", ariaLabel, describedById }: CtaUrlPreviewProps) {
  const overridesVersion = useOverridesVersion();
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  // Live URL recalculates when overrides change (if rebuild config provided).
  const liveUrl = useMemo(() => {
    if (rebuild) {
      return buildCtaUrl(url, rebuild.role ?? role, {
        source: rebuild.source,
        medium: rebuild.medium,
        campaign: rebuild.campaign,
      });
    }
    return url;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, rebuild?.role, rebuild?.campaign, rebuild?.source, rebuild?.medium, role, overridesVersion]);

  const utmContent = useMemo(() => getUtmContentForRole(role), [role, overridesVersion]);
  const isFallback =
    utmContent === DEFAULT_UTM_CONTENT && role?.toLowerCase() !== "unknown_role";

  const urlRef = useRef<HTMLElement>(null);

  const selectAll = () => {
    const node = urlRef.current;
    if (!node) return;
    node.focus();
    const range = document.createRange();
    range.selectNodeContents(node);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      toast({ title: "URL copied", description: "Final CTA URL copied to clipboard." });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({ title: "Copy failed", description: "Could not access clipboard.", variant: "destructive" });
    }
  };

  return (
    <Popover onOpenChange={(open) => { if (!open) setEditing(false); }}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          title="Preview & open"
          aria-label={ariaLabel}
          aria-describedby={describedById}
          className="h-11 w-11 sm:h-9 sm:w-9 touch-manipulation"
        >
          <ExternalLink className="w-5 h-5 sm:w-4 sm:h-4" aria-hidden="true" />
          <span className="sr-only">{ariaLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        collisionPadding={12}
        className="w-[min(92vw,28rem)] max-w-[92vw] max-h-[min(80vh,28rem)] p-2.5 flex flex-col"
        id={describedById}
        role="dialog"
        aria-label="Final CTA URL preview"
      >
        <div className="space-y-2 min-w-0 min-h-0 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-2 shrink-0">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Final CTA URL</p>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                isFallback
                  ? "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "border-border/40 bg-muted/40 text-muted-foreground"
              }`}
              title={isFallback ? "Role not in mapping — using fallback" : "Role mapped to utm_content"}
            >
              {isFallback ? "fallback" : "mapped"}
            </span>
          </div>

          <dl className="grid grid-cols-[auto,1fr] gap-x-2 gap-y-0.5 text-[11px] shrink-0">
            <dt className="text-muted-foreground">role</dt>
            <dd className="font-mono text-foreground/90 break-all">{role || "(none)"}</dd>
            <dt className="text-muted-foreground">utm_content</dt>
            <dd className="font-mono text-foreground/90 break-all">{utmContent}</dd>
          </dl>

          <code
            ref={urlRef}
            className="block w-full max-w-full text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all rounded bg-muted/40 p-2 border border-border/40 overflow-y-auto overscroll-contain flex-1 min-h-0 focus:outline-none focus:ring-2 focus:ring-ring"
            tabIndex={0}
            aria-label="Final CTA URL (scrollable if long). Press Ctrl/Cmd+A while focused to select all."
            onFocus={(e) => {
              // Auto-select on focus so keyboard users can immediately copy.
              const range = document.createRange();
              range.selectNodeContents(e.currentTarget);
              const sel = window.getSelection();
              sel?.removeAllRanges();
              sel?.addRange(range);
            }}
          >
            {liveUrl}
          </code>

          {editing ? (
            <MappingEditor onClose={() => setEditing(false)} />
          ) : (
            <div className="flex flex-wrap gap-2 pt-1 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs px-2"
                onClick={selectAll}
                aria-label="Select the entire CTA URL text"
                title="Select all"
              >
                <MousePointerClick className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Select all
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 h-8 text-xs"
                onClick={copy}
                aria-label="Copy final CTA URL to clipboard"
              >
                {copied ? <Check className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 text-xs px-2"
                onClick={() => setEditing(true)}
                aria-label="Edit role to utm_content mapping"
              >
                <Pencil className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Edit mapping
              </Button>
              <Button asChild size="sm" className="flex-1 h-8 text-xs">
                <a href={liveUrl} target="_blank" rel="noopener noreferrer" aria-label="Open final CTA URL in a new tab">
                  <ExternalLink className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                  Open
                </a>
              </Button>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/* ─────────────────────── Mapping editor ─────────────────────── */

interface MappingEditorProps {
  onClose: () => void;
}

function MappingEditor({ onClose }: MappingEditorProps) {
  // Combined keys = built-in roles ∪ existing override keys, so admin can
  // tweak built-ins AND remove/keep existing custom roles.
  const initial = useMemo(() => {
    const overrides = getRoleUtmOverrides();
    const merged: Record<string, string> = { ...ROLE_UTM_CONTENT, ...overrides };
    return merged;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [draft, setDraft] = useState<Record<string, string>>(initial);

  const updateField = (role: string, value: string) => {
    setDraft((prev) => ({ ...prev, [role]: value }));
  };

  const save = () => {
    // Persist only entries that differ from the built-in default — keeps
    // localStorage minimal and lets unedited rows fall back automatically.
    const overrides: Record<string, string> = {};
    for (const [k, v] of Object.entries(draft)) {
      const trimmed = (v ?? "").trim();
      if (!trimmed) continue;
      if (ROLE_UTM_CONTENT[k] !== trimmed) overrides[k] = trimmed;
    }
    setRoleUtmOverrides(overrides);
    toast({ title: "Mapping saved", description: "utm_content overrides updated for this browser." });
    onClose();
  };

  const reset = () => {
    clearRoleUtmOverrides();
    setDraft({ ...ROLE_UTM_CONTENT });
    toast({ title: "Mapping reset", description: "Reverted to built-in defaults." });
  };

  return (
    <div className="space-y-2 pt-1 shrink-0 border-t border-border/40 mt-1" role="group" aria-label="Edit role to utm_content mapping">
      <div className="flex items-center justify-between">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Role → utm_content</p>
        <span className="text-[10px] text-muted-foreground">stored in this browser</span>
      </div>
      <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
        {Object.entries(draft).map(([roleKey, value]) => (
          <div key={roleKey} className="flex items-center gap-2">
            <code className="text-[11px] font-mono text-muted-foreground w-20 shrink-0 truncate" title={roleKey}>
              {roleKey}
            </code>
            <Input
              value={value}
              onChange={(e) => updateField(roleKey, e.target.value)}
              className="h-7 text-[11px] font-mono"
              aria-label={`utm_content value for role ${roleKey}`}
              placeholder={ROLE_UTM_CONTENT[roleKey] ?? DEFAULT_UTM_CONTENT}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2 pt-1">
        <Button type="button" size="sm" className="flex-1 h-8 text-xs" onClick={save}>
          <Save className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
          Save
        </Button>
        <Button type="button" variant="outline" size="sm" className="h-8 text-xs px-2" onClick={reset} title="Reset to built-in defaults">
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
          Reset
        </Button>
        <Button type="button" variant="ghost" size="sm" className="h-8 text-xs px-2" onClick={onClose}>
          <X className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
          Cancel
        </Button>
      </div>
    </div>
  );
}
