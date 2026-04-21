import { useMemo } from "react";
import { useLivePollVotes } from "@/hooks/useLivePollVotes";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  pollId: string;
  question: string;
  type: "mc" | "wordcloud" | "rating" | "text" | "quiz" | "ranking";
  options?: { id: string; label: string }[];
  correctAnswer?: any;
  compact?: boolean;
}

const LivePollResults = ({ pollId, question, type, options = [], correctAnswer, compact }: Props) => {
  const { votes } = useLivePollVotes(pollId);

  const tally = useMemo(() => {
    const map: Record<string, number> = {};
    votes.forEach((v) => {
      const a = v.answer;
      if (Array.isArray(a)) a.forEach((x) => (map[String(x)] = (map[String(x)] ?? 0) + 1));
      else map[String(a)] = (map[String(a)] ?? 0) + 1;
    });
    return map;
  }, [votes]);

  const total = votes.length;

  return (
    <div className={cn("rounded-xl bg-card border border-border p-6", compact ? "text-sm" : "text-base")}>
      <h3 className={cn("font-heading font-bold text-foreground mb-4", compact ? "text-lg" : "text-2xl")}>
        {question}
      </h3>
      <p className="text-xs text-muted-foreground mb-4">{total} response{total === 1 ? "" : "s"}</p>

      {(type === "mc" || type === "quiz") && (
        <div className="space-y-2">
          {options.map((opt) => {
            const count = tally[opt.id] ?? 0;
            const pct = total ? (count / total) * 100 : 0;
            const isCorrect = type === "quiz" && correctAnswer === opt.id;
            return (
              <div key={opt.id} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className={cn("font-medium", isCorrect && "text-emerald-400")}>
                    {opt.label} {isCorrect && "✓"}
                  </span>
                  <span className="text-muted-foreground">{count} · {pct.toFixed(0)}%</span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden">
                  <div
                    className={cn("h-full transition-all duration-500", isCorrect ? "bg-emerald-500" : "bg-amber-500")}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {type === "rating" && (() => {
        const nums = votes.map((v) => Number(v.answer)).filter((n) => !isNaN(n));
        const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
        return (
          <div className="text-center py-6">
            <div className="text-5xl font-bold text-amber-400 mb-2">{avg.toFixed(1)}</div>
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className={cn("w-6 h-6", n <= Math.round(avg) ? "fill-amber-400 text-amber-400" : "text-muted-foreground")} />
              ))}
            </div>
          </div>
        );
      })()}

      {type === "wordcloud" && (
        <div className="flex flex-wrap gap-2 justify-center py-4">
          {Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([word, count]) => (
            <span
              key={word}
              className="px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold"
              style={{ fontSize: `${Math.min(2.5, 0.9 + count * 0.15)}rem` }}
            >
              {word}
            </span>
          ))}
          {!total && <p className="text-muted-foreground text-sm">Waiting for responses…</p>}
        </div>
      )}

      {type === "text" && (
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {votes.slice().reverse().map((v) => (
            <div key={v.id} className="p-3 rounded-lg bg-muted/40 text-foreground text-sm">
              {String(v.answer)}
            </div>
          ))}
          {!total && <p className="text-muted-foreground text-sm">Waiting for responses…</p>}
        </div>
      )}

      {type === "ranking" && (() => {
        // answer = ordered array of option ids; score = inverse position
        const scores: Record<string, number> = {};
        votes.forEach((v) => {
          if (Array.isArray(v.answer)) {
            v.answer.forEach((id, idx) => {
              scores[String(id)] = (scores[String(id)] ?? 0) + (v.answer.length - idx);
            });
          }
        });
        const ranked = options
          .map((o) => ({ ...o, score: scores[o.id] ?? 0 }))
          .sort((a, b) => b.score - a.score);
        return (
          <ol className="space-y-2">
            {ranked.map((o, i) => (
              <li key={o.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/40">
                <span className="text-2xl font-bold text-amber-400 w-8">{i + 1}</span>
                <span className="flex-1 font-medium">{o.label}</span>
                <span className="text-sm text-muted-foreground">{o.score} pts</span>
              </li>
            ))}
          </ol>
        );
      })()}
    </div>
  );
};

export default LivePollResults;
