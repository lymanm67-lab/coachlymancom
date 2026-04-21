import { useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";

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
          title="View live"
          aria-label={ariaLabel}
          aria-describedby={describedById}
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          <span className="sr-only">{ariaLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        collisionPadding={12}
        className="w-[min(92vw,28rem)] max-w-[92vw] p-2.5"
        id={describedById}
        role="dialog"
        aria-label="Final CTA URL preview"
      >
        <div className="space-y-2 min-w-0">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground">
            Final CTA URL (role: {role})
          </p>
          <code className="block w-full max-w-full text-[11px] font-mono leading-relaxed whitespace-pre-wrap break-all overflow-hidden rounded bg-muted/40 p-2 border border-border/40">
            {url}
          </code>
          <div className="flex gap-2 pt-1">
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
