import { useState } from "react";
import { Sparkles, Copy, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CONTENT_KINDS, type PosContentKind } from "@/lib/podcastos";
import { useGenerate, usePosContent } from "@/hooks/usePodcastOS";

function renderContent(kind: string, content: Record<string, unknown>) {
  const list = (key: string) => (Array.isArray(content[key]) ? (content[key] as unknown[]) : []);

  if (kind === "titles") {
    return (
      <ul className="space-y-2">
        {list("titles").map((t, i) => {
          const item = t as { text?: string; style?: string; reason?: string };
          return (
            <li key={i} className="rounded-md border p-2">
              <p className="font-medium">{item.text}</p>
              <p className="text-xs text-muted-foreground">
                {item.style} {item.reason ? `· ${item.reason}` : ""}
              </p>
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === "description") {
    return (
      <div className="space-y-3 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">Short</p>
          <p>{String(content.short ?? "")}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">Long</p>
          <p className="whitespace-pre-wrap">{String(content.long ?? "")}</p>
        </div>
      </div>
    );
  }
  if (kind === "show_notes") {
    return (
      <div className="space-y-3 text-sm">
        <p className="whitespace-pre-wrap">{String(content.summary ?? "")}</p>
        {list("takeaways").length > 0 && (
          <ul className="list-disc space-y-1 pl-5">
            {list("takeaways").map((t, i) => <li key={i}>{String(t)}</li>)}
          </ul>
        )}
        {list("timestamps").length > 0 && (
          <ul className="space-y-1">
            {list("timestamps").map((t, i) => {
              const item = t as { time?: string; label?: string };
              return (
                <li key={i} className="font-mono text-xs">
                  {item.time} {item.label}
                </li>
              );
            })}
          </ul>
        )}
        {content.cta ? <p className="font-medium">{String(content.cta)}</p> : null}
      </div>
    );
  }
  if (kind === "chapters") {
    return (
      <ul className="space-y-1 text-sm">
        {list("chapters").map((c, i) => {
          const item = c as { start?: string; title?: string };
          return (
            <li key={i}>
              <span className="font-mono text-xs text-muted-foreground">{item.start}</span> {item.title}
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === "keywords") {
    return (
      <div className="flex flex-wrap gap-2 text-sm">
        {[...list("keywords"), ...list("hashtags")].map((k, i) => (
          <span key={i} className="rounded-full bg-muted px-3 py-1 text-xs">{String(k)}</span>
        ))}
      </div>
    );
  }
  if (kind === "quotes") {
    return (
      <ul className="space-y-2 text-sm">
        {list("quotes").map((q, i) => {
          const item = q as { text?: string; speaker?: string; time?: string };
          return (
            <li key={i} className="border-l-2 border-primary pl-3">
              <p className="italic">{item.text}</p>
              <p className="text-xs text-muted-foreground">{item.speaker} · {item.time}</p>
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === "clips") {
    return (
      <ul className="space-y-2 text-sm">
        {list("clips").map((c, i) => {
          const item = c as { title?: string; start?: string; end?: string; hook?: string; why?: string; score?: number };
          return (
            <li key={i} className="rounded-md border p-2">
              <div className="flex items-center justify-between">
                <p className="font-medium">{item.title}</p>
                <span className="text-xs text-muted-foreground">{item.score}/100</span>
              </div>
              <p className="font-mono text-xs text-muted-foreground">{item.start} to {item.end}</p>
              {item.hook ? <p className="mt-1">{item.hook}</p> : null}
              {item.why ? <p className="text-xs text-muted-foreground">{item.why}</p> : null}
            </li>
          );
        })}
      </ul>
    );
  }
  if (kind === "social") {
    return (
      <ul className="space-y-2 text-sm">
        {list("posts").map((p, i) => {
          const item = p as { platform?: string; text?: string };
          return (
            <li key={i} className="rounded-md border p-2">
              <p className="text-xs font-semibold uppercase text-muted-foreground">{item.platform}</p>
              <p className="whitespace-pre-wrap">{item.text}</p>
            </li>
          );
        })}
      </ul>
    );
  }
  return <pre className="overflow-x-auto text-xs">{JSON.stringify(content, null, 2)}</pre>;
}

export default function ProducerPanel({ projectId, disabled }: { projectId: string; disabled: boolean }) {
  const { data: content } = usePosContent(projectId);
  const generate = useGenerate(projectId);
  const { toast } = useToast();
  const [extra, setExtra] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const run = async (kind: PosContentKind) => {
    setBusy(kind);
    try {
      await generate.mutateAsync({ kind, extra: extra.trim() || undefined });
      toast({ title: "Draft ready" });
    } catch (e) {
      toast({ title: "Could not generate", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-4">
      <Input
        value={extra}
        onChange={(e) => setExtra(e.target.value)}
        placeholder="Optional direction, for example: lean into the first-time founder angle"
      />
      {disabled && (
        <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
          Transcribe the episode to unlock the AI producer.
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {CONTENT_KINDS.map(({ kind, label }) => {
          const saved = content?.[kind];
          return (
            <Card key={kind}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <CardTitle className="text-base">{label}</CardTitle>
                <div className="flex gap-1">
                  {saved && (
                    <Button
                      size="icon"
                      variant="ghost"
                      title="Copy"
                      onClick={() => {
                        navigator.clipboard.writeText(JSON.stringify(saved.content, null, 2));
                        toast({ title: "Copied" });
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                  <Button size="sm" variant={saved ? "outline" : "default"} disabled={disabled || busy === kind} onClick={() => run(kind)}>
                    {busy === kind ? (
                      <RefreshCw className="mr-1 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-1 h-4 w-4" />
                    )}
                    {saved ? "Regenerate" : "Generate"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {saved ? (
                  renderContent(kind, saved.content)
                ) : (
                  <p className="text-sm text-muted-foreground">Nothing generated yet.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
