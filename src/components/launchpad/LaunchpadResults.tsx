import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { useState } from "react";

type Slide = { title: string; bullets: string[] };
type Email = { day: number; subject: string; preview: string; body: string };
type Social = { platform: string; hook: string; body: string; cta: string; hashtags: string[] };
type FunnelCopy = {
  headline: string; subheadline: string; hero_cta: string; problem: string;
  solution: string; benefits: string[]; social_proof: string; offer_summary: string; final_cta: string;
};

export interface LaunchpadBundle {
  deck_outline?: Slide[];
  funnel_copy?: FunnelCopy;
  vsl_script?: string;
  vsl_hook?: string;
  email_sequence?: Email[];
  social_posts?: Social[];
  roi_preset?: { label: string; input_label: string; multiplier: number; unit: string; headline: string };
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      <Copy className="mr-1 h-3 w-3" />
      {copied ? "Copied" : "Copy"}
    </Button>
  );
}

export default function LaunchpadResults({ bundle, mode }: { bundle: LaunchpadBundle; mode: "full" | "preview" }) {
  return (
    <div className="space-y-6">
      {bundle.deck_outline?.length ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pitch deck outline</CardTitle>
            <CopyButton text={JSON.stringify(bundle.deck_outline, null, 2)} />
          </CardHeader>
          <CardContent className="space-y-4">
            {bundle.deck_outline.map((s, i) => (
              <div key={i} className="rounded-md border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <Badge variant="secondary">Slide {i + 1}</Badge>
                  <h4 className="font-semibold">{s.title}</h4>
                </div>
                <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {s.bullets?.map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {mode === "preview" && (bundle as { vsl_hook?: string }).vsl_hook ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>VSL hook (preview)</CardTitle>
            <CopyButton text={(bundle as { vsl_hook?: string }).vsl_hook ?? ""} />
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm">{(bundle as { vsl_hook?: string }).vsl_hook}</p>
          </CardContent>
        </Card>
      ) : null}

      {bundle.funnel_copy ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Funnel landing copy</CardTitle>
            <CopyButton text={JSON.stringify(bundle.funnel_copy, null, 2)} />
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div><strong>Headline:</strong> {bundle.funnel_copy.headline}</div>
            <div><strong>Subheadline:</strong> {bundle.funnel_copy.subheadline}</div>
            <div><strong>Hero CTA:</strong> {bundle.funnel_copy.hero_cta}</div>
            <div><strong>Problem:</strong> {bundle.funnel_copy.problem}</div>
            <div><strong>Solution:</strong> {bundle.funnel_copy.solution}</div>
            <div>
              <strong>Benefits:</strong>
              <ul className="list-disc pl-5">{bundle.funnel_copy.benefits?.map((b, i) => <li key={i}>{b}</li>)}</ul>
            </div>
            <div><strong>Social proof:</strong> {bundle.funnel_copy.social_proof}</div>
            <div><strong>Offer summary:</strong> {bundle.funnel_copy.offer_summary}</div>
            <div><strong>Final CTA:</strong> {bundle.funnel_copy.final_cta}</div>
          </CardContent>
        </Card>
      ) : null}

      {bundle.vsl_script ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>VSL script (3 minutes)</CardTitle>
            <CopyButton text={bundle.vsl_script} />
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm">{bundle.vsl_script}</pre>
          </CardContent>
        </Card>
      ) : null}

      {bundle.email_sequence?.length ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>5-email nurture sequence</CardTitle>
            <CopyButton text={JSON.stringify(bundle.email_sequence, null, 2)} />
          </CardHeader>
          <CardContent className="space-y-4">
            {bundle.email_sequence.map((e, i) => (
              <div key={i} className="rounded-md border p-3">
                <div className="mb-2 flex items-center gap-2">
                  <Badge>Day {e.day}</Badge>
                  <h4 className="font-semibold">{e.subject}</h4>
                </div>
                <p className="mb-2 text-xs text-muted-foreground italic">{e.preview}</p>
                <p className="whitespace-pre-wrap text-sm">{e.body}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {bundle.social_posts?.length ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Social posts</CardTitle>
            <CopyButton text={JSON.stringify(bundle.social_posts, null, 2)} />
          </CardHeader>
          <CardContent className="space-y-4">
            {bundle.social_posts.map((p, i) => (
              <div key={i} className="rounded-md border p-3">
                <Badge className="mb-2">{p.platform}</Badge>
                <p className="font-semibold">{p.hook}</p>
                <p className="my-2 whitespace-pre-wrap text-sm">{p.body}</p>
                <p className="text-sm font-medium">{p.cta}</p>
                <p className="mt-1 text-xs text-primary">{p.hashtags?.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {bundle.roi_preset ? (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>ROI calculator preset</CardTitle>
            <CopyButton text={JSON.stringify(bundle.roi_preset, null, 2)} />
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>Label:</strong> {bundle.roi_preset.label}</div>
            <div><strong>Input:</strong> {bundle.roi_preset.input_label}</div>
            <div><strong>Multiplier:</strong> {bundle.roi_preset.multiplier} {bundle.roi_preset.unit}</div>
            <div><strong>Headline:</strong> {bundle.roi_preset.headline}</div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
