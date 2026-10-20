import { useState } from "react";
import { Sparkles, Copy, RefreshCw, Wand2, Undo2, Check, Pencil } from "lucide-react";
import DraftEditor from "./DraftEditor";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { CONTENT_KINDS, type PosContentKind } from "@/lib/podcastos";
import {
  useGenerate,
  usePosContent,
  useApplyReviewFixes,
  useUndoReviewFixes,
  useSetProjectTitle,
  usePosProject,
} from "@/hooks/usePodcastOS";

/**
 * Applies every timestamped fix and weak spot from an AI episode review onto
 * the transcript in one click, with a one-click undo backed by a snapshot.
 */
function ApplyFixesBar({
  projectId,
  review,
  disabled,
}: {
  projectId: string;
  review: Record<string, unknown>;
  disabled: boolean;
}) {
  const apply = useApplyReviewFixes(projectId);
  const undo = useUndoReviewFixes(projectId);
  const { toast } = useToast();
  const [undoId, setUndoId] = useState<string | null>(null);
  const [applied, setApplied] = useState(0);

  const count =
    (Array.isArray(review.fixes) ? review.fixes.length : 0) +
    (Array.isArray(review.weak_spots) ? review.weak_spots.length : 0);
  if (!count) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md border bg-muted/40 p-2">
      <Button
        size="sm"
        disabled={disabled || apply.isPending}
        onClick={async () => {
          const res = await apply.mutateAsync(review);
          setUndoId(res.versionId);
          setApplied(res.applied);
          toast({
            title: `Highlighted ${res.applied} transcript line${res.applied === 1 ? "" : "s"}`,
            description: res.skipped
              ? `${res.skipped} timestamp${res.skipped === 1 ? "" : "s"} had no matching line.`
              : "Open the transcript tab to work through them.",
          });
        }}
      >
        {apply.isPending ? <RefreshCw className="mr-1 h-4 w-4 animate-spin" /> : <Wand2 className="mr-1 h-4 w-4" />}
        Apply all fixes ({count})
      </Button>
      {undoId && (
        <Button
          size="sm"
          variant="outline"
          disabled={undo.isPending}
          onClick={async () => {
            await undo.mutateAsync(undoId);
            setUndoId(null);
          }}
        >
          <Undo2 className="mr-1 h-4 w-4" />
          Undo
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        {undoId
          ? `${applied} line${applied === 1 ? "" : "s"} marked in the transcript.`
          : "Marks each flagged moment in the transcript so you can jump to it."}
      </p>
    </div>
  );
}


/** Manual episode title entry, no AI cost. */
function ManualTitle({ projectId }: { projectId: string }) {
  const { data: project } = usePosProject(projectId);
  const setTitle = useSetProjectTitle(projectId);
  const { toast } = useToast();
  const [draft, setDraft] = useState<string | null>(null);
  const current = project?.title ?? "";
  const value = draft ?? current;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Episode title</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your own episode title"
        />
        <Button
          className="shrink-0"
          disabled={!value.trim() || value.trim() === current || setTitle.isPending}
          onClick={async () => {
            try {
              await setTitle.mutateAsync(value.trim());
              setDraft(null);
              toast({ title: "Episode title updated", description: value.trim() });
            } catch (e) {
              toast({
                title: "Could not set the title",
                description: (e as Error).message,
                variant: "destructive",
              });
            }
          }}
        >
          <Check className="mr-1 h-4 w-4" />
          Save title
        </Button>
      </CardContent>
    </Card>
  );
}

/** Title suggestions with a one click "use this title" action per option. */
function TitleOptions({
  projectId,
  titles,
}: {
  projectId: string;
  titles: { text?: string; style?: string; reason?: string }[];
}) {
  const setTitle = useSetProjectTitle(projectId);
  const { data: project } = usePosProject(projectId);
  const { toast } = useToast();
  const current = project?.title ?? "";

  return (
    <ul className="space-y-2">
      {titles.map((item, i) => {
        const text = item.text ?? "";
        const active = Boolean(text) && text === current;
        return (
          <li
            key={i}
            className={`rounded-md border p-2 ${active ? "border-primary bg-primary/5" : ""}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-medium">{text}</p>
                <p className="text-xs text-muted-foreground">
                  {item.style} {item.reason ? `· ${item.reason}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  title="Copy title"
                  onClick={() => {
                    navigator.clipboard.writeText(text);
                    toast({ title: "Title copied" });
                  }}
                >
                  <Copy className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant={active ? "secondary" : "outline"}
                  disabled={!text || active || setTitle.isPending}
                  onClick={async () => {
                    try {
                      await setTitle.mutateAsync(text);
                      toast({ title: "Episode title updated", description: text });
                    } catch (e) {
                      toast({
                        title: "Could not set the title",
                        description: (e as Error).message,
                        variant: "destructive",
                      });
                    }
                  }}
                >
                  {active ? <Check className="mr-1 h-4 w-4" /> : null}
                  {active ? "In use" : "Use this title"}
                </Button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function renderContent(kind: string, content: Record<string, unknown>, projectId: string) {
  const list = (key: string) => (Array.isArray(content[key]) ? (content[key] as unknown[]) : []);

  if (kind === "titles") {
    return (
      <TitleOptions
        projectId={projectId}
        titles={list("titles") as { text?: string; style?: string; reason?: string }[]}
      />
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
  if (kind === "review") {
    return (
      <div className="space-y-3 text-sm">
        <p className="text-2xl font-semibold">{String(content.overall ?? "")}/100</p>
        {list("scores").map((s, i) => {
          const item = s as { area?: string; score?: number; note?: string };
          return (
            <div key={i} className="rounded-md border p-2">
              <div className="flex items-center justify-between">
                <p className="font-medium capitalize">{String(item.area ?? "").replace(/_/g, " ")}</p>
                <span className="text-xs text-muted-foreground">{item.score}/100</span>
              </div>
              {item.note ? <p className="text-xs text-muted-foreground">{item.note}</p> : null}
            </div>
          );
        })}
        {list("strengths").length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Strengths</p>
            <ul className="list-disc space-y-1 pl-5">
              {list("strengths").map((s, i) => <li key={i}>{String(s)}</li>)}
            </ul>
          </div>
        )}
        {list("fixes").length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Fixes</p>
            <ul className="space-y-1">
              {list("fixes").map((f, i) => {
                const item = f as { issue?: string; fix?: string; time?: string };
                return (
                  <li key={i} className="rounded-md border p-2">
                    <p className="font-medium">{item.issue}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.time ? <span className="font-mono">{item.time} </span> : null}
                      {item.fix}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {content.audience_fit ? (
          <p className="text-xs text-muted-foreground">{String(content.audience_fit)}</p>
        ) : null}
      </div>
    );
  }
  if (kind === "newsletter") {
    return (
      <div className="space-y-2 text-sm">
        <p className="font-medium">{String(content.subject ?? "")}</p>
        <p className="text-xs text-muted-foreground">{String(content.preview ?? "")}</p>
        <p className="whitespace-pre-wrap">{String(content.body ?? "")}</p>
        {content.cta ? <p className="font-medium">{String(content.cta)}</p> : null}
      </div>
    );
  }
  if (kind === "blog") {
    return (
      <div className="space-y-2 text-sm">
        <p className="font-medium">{String(content.title ?? "")}</p>
        <p className="font-mono text-xs text-muted-foreground">/{String(content.slug ?? "")}</p>
        <p className="text-xs text-muted-foreground">{String(content.meta_description ?? "")}</p>
        <p className="whitespace-pre-wrap">{String(content.body ?? "")}</p>
        {list("faq").map((f, i) => {
          const item = f as { q?: string; a?: string };
          return (
            <div key={i} className="rounded-md border p-2">
              <p className="font-medium">{item.q}</p>
              <p className="text-xs text-muted-foreground">{item.a}</p>
            </div>
          );
        })}
      </div>
    );
  }
  if (kind === "youtube") {
    return (
      <div className="space-y-2 text-sm">
        <p className="font-medium">{String(content.title ?? "")}</p>
        <p className="whitespace-pre-wrap">{String(content.description ?? "")}</p>
        {list("chapters").length > 0 && (
          <ul className="space-y-1 font-mono text-xs text-muted-foreground">
            {list("chapters").map((c, i) => {
              const item = c as { start?: string; title?: string };
              return <li key={i}>{item.start} {item.title}</li>;
            })}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          {list("tags").map((t, i) => (
            <span key={i} className="rounded-full bg-muted px-3 py-1 text-xs">{String(t)}</span>
          ))}
        </div>
        {content.pinned_comment ? (
          <p className="rounded-md border p-2 text-xs">{String(content.pinned_comment)}</p>
        ) : null}
        {list("thumbnail_ideas").length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-xs text-muted-foreground">
            {list("thumbnail_ideas").map((t, i) => <li key={i}>{String(t)}</li>)}
          </ul>
        )}
      </div>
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
  const [editing, setEditing] = useState<string | null>(null);

  const run = async (kind: PosContentKind, force = false) => {
    setBusy(kind);
    try {
      const res = (await generate.mutateAsync({
        kind,
        extra: extra.trim() || undefined,
        force,
      })) as { cached?: boolean } | undefined;
      toast({
        title: res?.cached ? "Draft ready (reused, no AI cost)" : "Draft ready",
      });
    } catch (e) {
      toast({ title: "Could not generate", description: (e as Error).message, variant: "destructive" });
    } finally {
      setBusy(null);
    }
  };

  const AUTO_KINDS: PosContentKind[] = [
    "description",
    "show_notes",
    "chapters",
    "keywords",
    "quotes",
    "social",
    "review",
    "newsletter",
    "blog",
    "youtube",
  ];

  const runAll = async () => {
    let done = 0;
    for (const kind of AUTO_KINDS) {
      setBusy(kind);
      try {
        await generate.mutateAsync({ kind, extra: extra.trim() || undefined, force: false });
        done += 1;
      } catch (e) {
        setBusy(null);
        toast({
          title: `Stopped at ${kind}`,
          description: (e as Error).message,
          variant: "destructive",
        });
        return;
      }
    }
    setBusy(null);
    toast({ title: `Generated ${done} of ${AUTO_KINDS.length} drafts` });
  };

  return (
    <div className="space-y-4">
      <ManualTitle projectId={projectId} />
      <Input
        value={extra}
        onChange={(e) => setExtra(e.target.value)}
        placeholder="Optional direction, for example: lean into the first-time founder angle"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button disabled={disabled || Boolean(busy)} onClick={runAll}>
          {busy ? <RefreshCw className="mr-1 h-4 w-4 animate-spin" /> : <Sparkles className="mr-1 h-4 w-4" />}
          {busy ? `Generating ${busy.replace(/_/g, " ")}...` : "Auto-generate all drafts"}
        </Button>
        <p className="text-xs text-muted-foreground">
          Descriptions, show notes, chapters, keywords and hashtags, pull quotes, social posts, episode review, newsletter issue, blog article, YouTube package. Existing drafts are reused, no extra AI cost.
        </p>
      </div>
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
                  {saved && editing !== kind && (
                    <Button size="icon" variant="ghost" title="Edit" aria-label={`Edit ${label}`} onClick={() => setEditing(kind)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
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
                  <Button size="sm" variant={saved ? "outline" : "default"} disabled={disabled || busy === kind} onClick={() => run(kind, Boolean(saved))}>
                    {busy === kind ? (
                      <RefreshCw className="mr-1 h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="mr-1 h-4 w-4" />
                    )}
                    {saved ? "Regenerate" : "Generate"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {saved && editing === kind ? (
                  <DraftEditor projectId={projectId} kind={kind} content={saved.content} onDone={() => setEditing(null)} />
                ) : saved ? (
                  <>
                    {kind === "review" && (
                      <ApplyFixesBar projectId={projectId} review={saved.content} disabled={disabled} />
                    )}
                    {renderContent(kind, saved.content, projectId)}
                  </>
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
