import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Monitor, Smartphone, Maximize2, Check } from "lucide-react";
import { CAMPAIGN_STARTERS, type CampaignStarter } from "./campaignStarters";
import { wrapPlainText } from "./emailLayout";

const FRAME_W = { desktop: 620, mobile: 390 } as const;
const THUMB_W = 300;
const THUMB_H = 260;

type Device = "desktop" | "mobile";

function starterHtml(s: CampaignStarter) {
  if (s.mode === "html" && s.html_body) return s.html_body;
  return wrapPlainText(s.body, s.subject);
}

export default function TemplateGallery({
  selectedId,
  onSelect,
}: {
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const [device, setDevice] = useState<Device>("desktop");
  const [expanded, setExpanded] = useState<CampaignStarter | null>(null);

  const frameW = FRAME_W[device];
  const scale = THUMB_W / frameW;
  const rendered = useMemo(
    () => CAMPAIGN_STARTERS.map((s) => ({ starter: s, html: starterHtml(s) })),
    []
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h4 className="text-sm font-semibold">Template gallery</h4>
          <p className="text-xs text-muted-foreground">Compare layouts side by side, then load one into the builder.</p>
        </div>
        <div className="flex items-center gap-1 rounded-lg border border-border p-1">
          <Button
            size="sm"
            variant={device === "desktop" ? "default" : "ghost"}
            onClick={() => setDevice("desktop")}
            className="h-7 px-2 text-xs"
          >
            <Monitor className="h-3.5 w-3.5 mr-1" /> Desktop
          </Button>
          <Button
            size="sm"
            variant={device === "mobile" ? "default" : "ghost"}
            onClick={() => setDevice("mobile")}
            className="h-7 px-2 text-xs"
          >
            <Smartphone className="h-3.5 w-3.5 mr-1" /> Mobile
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rendered.map(({ starter, html }) => {
          const active = selectedId === starter.id;
          return (
            <div
              key={starter.id}
              className={`rounded-xl border overflow-hidden transition-colors ${active ? "border-accent ring-1 ring-accent/40" : "border-border hover:border-accent/40"}`}
            >
              <div
                className="relative bg-muted/40 mx-auto overflow-hidden border-b border-border"
                style={{ width: THUMB_W, height: THUMB_H }}
              >
                <iframe
                  title={`${starter.label} thumbnail`}
                  srcDoc={html}
                  scrolling="no"
                  tabIndex={-1}
                  className="pointer-events-none border-0 bg-white"
                  style={{
                    width: frameW,
                    height: THUMB_H / scale,
                    transform: `scale(${scale})`,
                    transformOrigin: "top left",
                  }}
                />
                <button
                  type="button"
                  onClick={() => setExpanded(starter)}
                  className="absolute top-2 right-2 rounded-md bg-background/90 border border-border p-1.5 hover:border-accent"
                  aria-label={`Expand ${starter.label} preview`}
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold">{starter.label}</p>
                    <p className="text-xs text-muted-foreground">{starter.description}</p>
                  </div>
                  {active && <Badge className="shrink-0">In use</Badge>}
                </div>
                <p className="text-xs text-muted-foreground truncate">Subject: {starter.subject}</p>
                <Button size="sm" variant={active ? "secondary" : "default"} className="w-full" onClick={() => onSelect(starter.id)}>
                  {active ? <><Check className="h-3.5 w-3.5 mr-1" /> Loaded</> : "Use this template"}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog open={!!expanded} onOpenChange={(o) => !o && setExpanded(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{expanded?.label}</DialogTitle>
          </DialogHeader>
          <div className="flex items-center gap-1 rounded-lg border border-border p-1 w-fit">
            <Button size="sm" variant={device === "desktop" ? "default" : "ghost"} onClick={() => setDevice("desktop")} className="h-7 px-2 text-xs">
              <Monitor className="h-3.5 w-3.5 mr-1" /> Desktop
            </Button>
            <Button size="sm" variant={device === "mobile" ? "default" : "ghost"} onClick={() => setDevice("mobile")} className="h-7 px-2 text-xs">
              <Smartphone className="h-3.5 w-3.5 mr-1" /> Mobile
            </Button>
          </div>
          <div className="overflow-auto rounded-lg border border-border bg-muted/30 p-3">
            {expanded && (
              <iframe
                title={`${expanded.label} preview`}
                srcDoc={starterHtml(expanded)}
                className="bg-white rounded-md border border-border mx-auto block"
                style={{ width: frameW, maxWidth: "100%", height: 560 }}
              />
            )}
          </div>
          {expanded && (
            <Button onClick={() => { onSelect(expanded.id); setExpanded(null); }}>Use this template</Button>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
