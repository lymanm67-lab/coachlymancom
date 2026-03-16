import { useState, useEffect, useCallback } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Star, StickyNote, Save, Printer } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const STORAGE_PREFIX = "guide_progress_";
const SCORE_LABELS = ["Not rated", "Beginning", "Developing", "Confident", "Strong", "Mastered"];
const SCORE_COLORS = ["bg-muted", "bg-destructive/60", "bg-orange-400", "bg-yellow-400", "bg-accent/70", "bg-accent"];

interface InteractiveReflectionProps {
  guideSlug: string;
  chapterIndex: number;
  questions: string[];
  totalChapters: number;
}

interface ChapterState {
  checked: boolean[];
  notes: string;
  score: number;
}

function getStorageKey(slug: string) {
  return STORAGE_PREFIX + slug;
}

function loadState(slug: string, totalChapters: number, questionCounts: number[]): ChapterState[] {
  try {
    const raw = localStorage.getItem(getStorageKey(slug));
    if (raw) return JSON.parse(raw);
  } catch {}
  return Array.from({ length: totalChapters }, (_, i) => ({
    checked: Array(questionCounts[i] || 3).fill(false),
    notes: "",
    score: 0,
  }));
}

/** Lightweight interactive reflection block — drop into any ebook chapter */
export function InteractiveReflection({ guideSlug, chapterIndex, questions, totalChapters }: InteractiveReflectionProps) {
  const { toast } = useToast();

  // We store per-slug so all chapters share the same localStorage blob
  const [allState, setAllState] = useState<ChapterState[]>(() => {
    const counts = Array(totalChapters).fill(questions.length);
    return loadState(guideSlug, totalChapters, counts);
  });

  const state = allState[chapterIndex] || { checked: questions.map(() => false), notes: "", score: 0 };

  // Persist to localStorage on change
  useEffect(() => {
    localStorage.setItem(getStorageKey(guideSlug), JSON.stringify(allState));
  }, [allState, guideSlug]);

  const update = useCallback((partial: Partial<ChapterState>) => {
    setAllState(prev => {
      const next = [...prev];
      // Ensure chapter exists
      while (next.length <= chapterIndex) {
        next.push({ checked: questions.map(() => false), notes: "", score: 0 });
      }
      next[chapterIndex] = { ...next[chapterIndex], ...partial };
      return next;
    });
  }, [chapterIndex, questions]);

  const toggleCheck = (i: number) => {
    const newChecked = [...state.checked];
    // Ensure array is long enough
    while (newChecked.length <= i) newChecked.push(false);
    newChecked[i] = !newChecked[i];
    update({ checked: newChecked });
  };

  const checkedCount = state.checked.filter(Boolean).length;

  return (
    <div className="my-10 space-y-6">
      {/* Interactive Reflection Questions */}
      <div className="rounded-2xl border border-primary/20 bg-primary/5 p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading text-lg font-bold text-primary m-0 flex items-center gap-2">
            🪞 Reflection Questions
          </h3>
          <span className="text-xs text-muted-foreground font-medium">
            {checkedCount}/{questions.length} reflected
          </span>
        </div>
        <ol className="space-y-3 list-none p-0">
          {questions.map((q, i) => (
            <li key={i} className="flex items-start gap-3">
              <button
                onClick={() => toggleCheck(i)}
                className={`mt-1 flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                  state.checked[i]
                    ? "bg-accent border-accent text-accent-foreground"
                    : "border-muted-foreground/30 hover:border-accent/50"
                }`}
                aria-label={`Mark reflection ${i + 1} as considered`}
              >
                {state.checked[i] && <CheckCircle className="w-3 h-3" />}
              </button>
              <span className={`text-foreground/80 font-body leading-relaxed ${state.checked[i] ? "line-through opacity-60" : ""}`}>
                {q}
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* Self-assessment */}
      <div className="rounded-2xl border bg-card p-6 space-y-3">
        <h4 className="font-heading text-sm font-bold flex items-center gap-2">
          <Star className="w-4 h-4 text-accent" />
          How confident are you in this area?
        </h4>
        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5].map(s => (
            <button
              key={s}
              onClick={() => update({ score: s })}
              className={`w-9 h-9 rounded-lg font-bold text-sm transition-all ${
                state.score >= s
                  ? `${SCORE_COLORS[s]} text-white shadow-md scale-105`
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {s}
            </button>
          ))}
          <span className="text-xs text-muted-foreground ml-2">{SCORE_LABELS[state.score]}</span>
        </div>
      </div>

      {/* Notes */}
      <div className="space-y-2">
        <label className="text-sm font-medium flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-muted-foreground" />
          My Notes & Reflections
        </label>
        <Textarea
          value={state.notes}
          onChange={e => update({ notes: e.target.value })}
          placeholder="Capture your thoughts on this chapter..."
          rows={3}
          className="resize-none"
        />
      </div>
    </div>
  );
}

/** Progress bar + save/print controls for ebook top bars */
export function EbookProgressBar({ guideSlug, totalChapters }: { guideSlug: string; totalChapters: number }) {
  const { toast } = useToast();
  const [userId, setUserId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setUserId(session.user.id);
    });
  }, []);

  const allState: ChapterState[] = (() => {
    try {
      const raw = localStorage.getItem(getStorageKey(guideSlug));
      if (raw) return JSON.parse(raw);
    } catch {}
    return [];
  })();

  const totalChecked = allState.reduce((s, c) => s + (c.checked?.filter(Boolean).length || 0), 0);
  const totalItems = allState.reduce((s, c) => s + (c.checked?.length || 0), 0);
  const totalScore = allState.reduce((s, c) => s + (c.score || 0), 0);
  const maxScore = totalChapters * 5;
  const pct = totalItems > 0 ? Math.round((totalChecked / totalItems) * 100) : 0;

  const saveToAccount = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({ title: "Sign in to save progress", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      for (let i = 0; i < allState.length; i++) {
        const s = allState[i];
        await supabase.from("guide_responses").upsert({
          user_id: session.user.id,
          guide_slug: guideSlug,
          step_index: i,
          checked_items: s.checked || [],
          notes: s.notes || "",
          self_score: s.score || 0,
        }, { onConflict: "user_id,guide_slug,step_index" });
      }
      toast({ title: "Progress saved!" });
    } catch (err: any) {
      toast({ title: "Save failed", description: err.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print sticky top-0 z-40 bg-background/95 backdrop-blur border-b border-border">
      <div className="container mx-auto px-4 py-2 flex items-center gap-3">
        <Progress value={pct} className="flex-1 h-2" />
        <span className="text-xs text-muted-foreground whitespace-nowrap">{pct}% · {totalScore}/{maxScore}★</span>
        {userId && (
          <Button variant="ghost" size="sm" onClick={saveToAccount} disabled={saving} className="gap-1 h-7 text-xs">
            <Save className="w-3 h-3" /> {saving ? "..." : "Save"}
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => window.print()} className="gap-1 h-7 text-xs">
          <Printer className="w-3 h-3" /> Print
        </Button>
      </div>
    </div>
  );
}
