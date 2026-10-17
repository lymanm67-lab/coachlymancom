import { useMemo, useState } from "react";
import { Eye, EyeOff, Star, Search, Pencil, X, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";
import {
  useDeleteSpeaker,
  useMergeSpeakers,
  useRenameSpeaker,
  useResetSpeakers,
  useDeleteTranscript,
  useUpdateSegment,
} from "@/hooks/usePodcastOS";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import TimeCutBox from "./TimeCutBox";
import CutTimeline from "./CutTimeline";
import type { PosShowFlow } from "@/hooks/usePosShowFlow";

interface Props {
  projectId: string;
  segments: PosSegment[];
  speakers: PosSpeaker[];
  currentTime: number;
  onSeek: (seconds: number) => void;
  showFlow?: PosShowFlow;
}

export default function TranscriptEditor({ projectId, segments, speakers, currentTime, onSeek, showFlow }: Props) {
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const update = useUpdateSegment(projectId);
  const rename = useRenameSpeaker(projectId);
  const merge = useMergeSpeakers(projectId);
  const remove = useDeleteSpeaker(projectId);
  const reset = useResetSpeakers(projectId);
  const wipe = useDeleteTranscript(projectId);
  const [mergeFrom, setMergeFrom] = useState<string>("");
  const [mergeInto, setMergeInto] = useState<string>("");

  // Unsaved wording edits survive a refresh or crash by living in this browser
  // until the creator saves or cancels them.
  const draftKey = (segmentId: string) => `pos-draft:${projectId}:${segmentId}`;
  const saveDraft = (segmentId: string, value: string) => {
    try {
      localStorage.setItem(draftKey(segmentId), value);
    } catch {
      /* storage full or blocked, editing still works */
    }
  };
  const clearDraft = (segmentId: string) => {
    try {
      localStorage.removeItem(draftKey(segmentId));
    } catch {
      /* ignore */
    }
  };
  const recovered = useMemo(() => {
    const out: { id: string; value: string }[] = [];
    for (const seg of segments) {
      try {
        const v = localStorage.getItem(draftKey(seg.id));
        if (v !== null && v !== (seg.edited_text ?? seg.text)) out.push({ id: seg.id, value: v });
      } catch {
        /* ignore */
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segments, projectId]);
  const [dismissedRecovery, setDismissedRecovery] = useState(false);

  const speakerName = useMemo(
    () => new Map(speakers.map((s) => [s.id, s.name])),
    [speakers],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return segments;
    return segments.filter((s) => (s.edited_text ?? s.text).toLowerCase().includes(q));
  }, [segments, query]);

  const keptSeconds = segments
    .filter((s) => !s.removed)
    .reduce((n, s) => n + (Number(s.end_time) - Number(s.start_time)), 0);

  return (
    <div className="space-y-4">
      <CutTimeline projectId={projectId} segments={segments} currentTime={currentTime} onSeek={onSeek} showFlow={showFlow} />
      <TimeCutBox projectId={projectId} segments={segments} />
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[180px]">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the transcript"
            className="pl-8"
          />
        </div>
        <Badge variant="secondary">{formatTime(keptSeconds)} kept</Badge>
        <Badge variant="outline">{segments.filter((s) => s.removed).length} removed</Badge>
      </div>

      {recovered.length > 0 && !dismissedRecovery && (
        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
          <span className="font-medium">
            {recovered.length} unsaved line edit{recovered.length === 1 ? "" : "s"} recovered from your last session.
          </span>
          <Button
            size="sm"
            disabled={update.isPending}
            onClick={async () => {
              for (const r of recovered) {
                await update.mutateAsync({ id: r.id, patch: { edited_text: r.value } });
                clearDraft(r.id);
              }
              setDismissedRecovery(true);
            }}
          >
            Apply all
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              recovered.forEach((r) => clearDraft(r.id));
              setDismissedRecovery(true);
            }}
          >
            Discard
          </Button>
        </div>
      )}

      {segments.length > 0 && (
        <div className="space-y-3 rounded-lg border p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted-foreground">Speakers:</span>
            {speakers.length === 0 && (
              <span className="text-sm text-muted-foreground">
                None detected yet. Run "Transcribe and split speakers" in the AI producer tab to detect the host and guest.
              </span>
            )}
            {speakers.map((s) => (
              <div key={s.id} className="flex items-center gap-1">
                <Input
                  defaultValue={s.name}
                  className="h-8 w-40"
                  aria-label={`Speaker name for ${s.name}`}
                  onBlur={(e) => {
                    const name = e.target.value.trim();
                    if (name && name !== s.name) rename.mutate({ id: s.id, name });
                  }}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground"
                  aria-label={`Delete speaker ${s.name}`}
                  title={`Delete ${s.name}`}
                  disabled={remove.isPending}
                  onClick={() => {
                    if (window.confirm(`Delete "${s.name}"? Their lines stay in the transcript but become unassigned.`)) {
                      remove.mutate(s.id);
                    }
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              size="sm"
              variant="outline"
              disabled={reset.isPending}
              onClick={() => {
                if (window.confirm("Delete all speakers and start over? The transcript text is kept, only speaker labels are cleared.")) {
                  reset.mutate();
                }
              }}
            >
              <RotateCcw className="mr-1 h-4 w-4" />
              Clear speaker labels
            </Button>
            <Button
              size="sm"
              variant="destructive"
              disabled={wipe.isPending}
              onClick={() => {
                if (
                  window.confirm(
                    "Delete the entire transcript? Every line of text and every speaker is removed. You will need to transcribe again.",
                  )
                ) {
                  wipe.mutate();
                }
              }}
            >
              <Trash2 className="mr-1 h-4 w-4" />
              {wipe.isPending ? "Deleting..." : "Delete transcript"}
            </Button>
          </div>

          {speakers.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-muted-foreground">Same voice split in two? Merge</span>
              <Select value={mergeFrom} onValueChange={setMergeFrom}>
                <SelectTrigger className="h-8 w-40"><SelectValue placeholder="Speaker" /></SelectTrigger>
                <SelectContent>
                  {speakers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="text-muted-foreground">into</span>
              <Select value={mergeInto} onValueChange={setMergeInto}>
                <SelectTrigger className="h-8 w-40"><SelectValue placeholder="Speaker" /></SelectTrigger>
                <SelectContent>
                  {speakers.filter((s) => s.id !== mergeFrom).map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                size="sm"
                variant="outline"
                disabled={!mergeFrom || !mergeInto || mergeFrom === mergeInto || merge.isPending}
                onClick={() => {
                  merge.mutate({ fromId: mergeFrom, intoId: mergeInto });
                  setMergeFrom("");
                  setMergeInto("");
                }}
              >
                Merge
              </Button>
            </div>
          )}
        </div>
      )}

      <div className="space-y-1">
        {filtered.map((seg) => {
          const active = currentTime >= Number(seg.start_time) && currentTime < Number(seg.end_time);
          const text = seg.edited_text ?? seg.text;
          return (
            <div
              key={seg.id}
              className={cn(
                "group grid grid-cols-[70px_1fr_auto] items-start gap-3 rounded-md p-2 transition-colors",
                active && "bg-primary/10",
                seg.removed && "opacity-45",
                seg.highlighted && "ring-1 ring-primary/50",
              )}
            >
              <button
                onClick={() => onSeek(Number(seg.start_time))}
                className="pt-1 text-left font-mono text-xs text-muted-foreground hover:text-primary"
              >
                {formatTime(Number(seg.start_time))}
              </button>

              <div className="min-w-0">
                <div className="text-xs font-medium text-primary">
                  {speakerName.get(seg.speaker_id ?? "") ?? "Speaker"}
                </div>
                {editingId === seg.id ? (
                  <div className="mt-1 space-y-2">
                    <Textarea
                      value={draft}
                      onChange={(e) => {
                        setDraft(e.target.value);
                        saveDraft(seg.id, e.target.value);
                      }}
                      rows={3}
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          update.mutate({ id: seg.id, patch: { edited_text: draft } });
                          clearDraft(seg.id);
                          setEditingId(null);
                        }}
                      >
                        Save
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          clearDraft(seg.id);
                          setEditingId(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <span className="text-xs text-muted-foreground">Draft kept in this browser until you save.</span>
                      {seg.edited_text && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            update.mutate({ id: seg.id, patch: { edited_text: null } });
                            setEditingId(null);
                          }}
                        >
                          Reset to original
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className={cn("text-sm leading-relaxed", seg.removed && "line-through")}>{text}</p>
                )}
              </div>

              <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                <Button
                  size="icon"
                  variant="ghost"
                  title="Edit wording"
                  onClick={() => {
                    setEditingId(seg.id);
                    setDraft(text);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title={seg.removed ? "Restore" : "Remove from the cut"}
                  onClick={() => update.mutate({ id: seg.id, patch: { removed: !seg.removed } })}
                >
                  {seg.removed ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  title="Mark as a highlight"
                  onClick={() => update.mutate({ id: seg.id, patch: { highlighted: !seg.highlighted } })}
                >
                  <Star className={cn("h-4 w-4", seg.highlighted && "fill-primary text-primary")} />
                </Button>
              </div>
            </div>
          );
        })}
        {!filtered.length && (
          <p className="py-8 text-center text-sm text-muted-foreground">No lines match that search.</p>
        )}
      </div>
    </div>
  );
}
