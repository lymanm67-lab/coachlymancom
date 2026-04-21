import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";
import { getUtmContentForRole, DEFAULT_UTM_CONTENT } from "@/components/erp/ctaUrl";

interface CtaUrlPreviewProps {
  url: string;
  /** Role used to compute utm_content; shown in the preview header */
  role?: string;
  /** Accessible label for the trigger button */
  ariaLabel: string;
  /** DOM id used for aria-describedby on the trigger */
  describedById: string;
}

/**
 * Trigger that opens a popover previewing the final CTA URL with
 * Copy + Open actions. Used in admin lists so admins can verify and
 * copy the UTM-tagged URL without navigating away.
 */
export function CtaUrlPreview({ url, role = "admin", ariaLabel, describedById }: CtaUrlPreviewProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({ title: "URL copied", description: "Final CTA URL copied to clipboard." });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast({ title: "Copy failed", description: "Could not access clipboard.", variant: "destructive" });
    }
  };

  return (
    <Popover>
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
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Final CTA URL
            </p>
            {(() => {
              const utmContent = getUtmContentForRole(role);
              const isFallback = utmContent === DEFAULT_UTM_CONTENT && role?.toLowerCase() !== "unknown_role";
              return (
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
              );
            })()}
          </div>
          <dl className="grid grid-cols-[auto,1fr] gap-x-2 gap-y-0.5 text-[11px] shrink-0">
            <dt className="text-muted-foreground">role</dt>
            <dd className="font-mono text-foreground/90 break-all">{role || "(none)"}</dd>
            <dt className="text-muted-foreground">utm_content</dt>
            <dd className="font-mono text-foreground/90 break-all">{getUtmContentForRole(role)}</dd>
          </dl>
          <code
            className="block w-full max-w-full text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all rounded bg-muted/40 p-2 border border-border/40 overflow-y-auto overscroll-contain flex-1 min-h-0"
            tabIndex={0}
            aria-label="Final CTA URL (scrollable if long)"
          >
            {url}
          </code>
          <div className="flex gap-2 pt-1 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={copy}
              aria-label="Copy final CTA URL to clipboard"
            >
              {copied ? <Check className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />}
              {copied ? "Copied" : "Copy URL"}
            </Button>
            <Button asChild size="sm" className="flex-1 h-8 text-xs">
              <a href={url} target="_blank" rel="noopener noreferrer" aria-label="Open final CTA URL in a new tab">
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                Open
              </a>
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
