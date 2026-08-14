import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatTime, type PosSegment, type PosSpeaker } from "@/lib/podcastos";

const FILLERS = ["um", "uh", "erm", "you know", "i mean", "sort of", "kind of", "basically", "actually", "literally", "like"];

interface Props {
  segments: PosSegment[];
  speakers: PosSpeaker[];
  onSeek: (seconds: number) => void;
}

export default function EpisodeInsightsPanel({ segments, speakers, onSeek }: Props) {
  const stats = useMemo(() => {
    const kept = segments.filter((s) => !s.removed);
    const nameOf = new Map(speakers.map((s) => [s.id, s.name || s.label]));

    let words = 0;
    let seconds = 0;
    const talk = new Map<string, { seconds: number; words: number }>();
    const fillerHits: { time: number; word: string; line: string }[] = [];
    const gaps: { time: number; length: number }[] = [];
    const monologues: { time: number; length: number; speaker: string }[] = [];

    let prevEnd: number | null = null;
    let runSpeaker: string | null = null;
    let runStart = 0;
    let runEnd = 0;

    for (const seg of kept) {
      const text = (seg.edited_text ?? seg.text ?? "").trim();
      const dur = Math.max(0, Number(seg.end_time) - Number(seg.start_time));
      const wordCount = text ? text.split(/\s+/).length : 0;
      words += wordCount;
      seconds += dur;

      const who = nameOf.get(seg.speaker_id ?? "") ?? "Unlabeled";
      const bucket = talk.get(who) ?? { seconds: 0, words: 0 };
      talk.set(who, { seconds: bucket.seconds + dur, words: bucket.words + wordCount });

      const lower = ` ${text.toLowerCase().replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ")} `;
      for (const f of FILLERS) {
        const matches = lower.split(` ${f} `).length - 1;
        for (let i = 0; i < matches; i++) fillerHits.push({ time: Number(seg.start_time), word: f, line: text });
      }

      if (prevEnd !== null) {
        const gap = Number(seg.start_time) - prevEnd;
        if (gap >= 3) gaps.push({ time: prevEnd, length: gap });
      }
      prevEnd = Number(seg.end_time);

      if (who === runSpeaker) {
        runEnd = Number(seg.end_time);
      } else {
        if (runSpeaker && runEnd - runStart >= 120) {
          monologues.push({ time: runStart, length: runEnd - runStart, speaker: runSpeaker });
        }
        runSpeaker = who;
        runStart = Number(seg.start_time);
        runEnd = Number(seg.end_time);
      }
    }
    if (runSpeaker && runEnd - runStart >= 120) {
      monologues.push({ time: runStart, length: runEnd - runStart, speaker: runSpeaker });
    }

    const talkRows = [...talk.entries()]
      .map(([name, v]) => ({ name, ...v, share: seconds > 0 ? (v.seconds / seconds) * 100 : 0 }))
      .sort((a, b) => b.seconds - a.seconds);

    const fillerCounts = new Map<string, number>();
    fillerHits.forEach((h) => fillerCounts.set(h.word, (fillerCounts.get(h.word) ?? 0) + 1));

    return {
      keptCount: kept.length,
      removedCount: segments.length - kept.length,
      words,
      seconds,
      wpm: seconds > 0 ? Math.round((words / seconds) * 60) : 0,
      talkRows,
      fillerHits: fillerHits.sort((a, b) => a.time - b.time),
      fillerCounts: [...fillerCounts.entries()].sort((a, b) => b[1] - a[1]),
      gaps: gaps.sort((a, b) => b.length - a.length).slice(0, 12),
      monologues: monologues.sort((a, b) => b.length - a.length).slice(0, 8),
      highlights: segments.filter((s) => s.highlighted && !s.removed),
    };
  }, [segments, speakers]);

  if (!segments.length) {
    return (
      <p className="rounded-md border border-dashed p-4 text-sm text-muted-foreground">
        Transcribe the episode to see pacing, talk time, and filler word insights. These reports run in your browser and cost nothing.
      </p>
    );
  }

  const fillerRate = stats.words > 0 ? (stats.fillerHits.length / stats.words) * 100 : 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Kept runtime", value: formatTime(stats.seconds) },
          { label: "Words", value: stats.words.toLocaleString() },
          { label: "Words per minute", value: String(stats.wpm) },
          { label: "Filler rate", value: `${fillerRate.toFixed(1)}%` },
        ].map((m) => (
          <Card key={m.label}>
            <CardContent className="pt-6">
              <p className="text-xs uppercase text-muted-foreground">{m.label}</p>
              <p className="text-2xl font-semibold">{m.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Talk time balance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {stats.talkRows.map((row) => (
            <div key={row.name}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{row.name}</span>
                <span className="text-muted-foreground">
                  {row.share.toFixed(0)}% · {formatTime(row.seconds)} · {row.words.toLocaleString()} words
                </span>
              </div>
              <Progress value={row.share} className="mt-1 h-2" />
            </div>
          ))}
          {stats.talkRows.length < 2 && (
            <p className="text-xs text-muted-foreground">
              Split speakers in the AI producer tab to compare host and guest talk time.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Filler words ({stats.fillerHits.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {stats.fillerCounts.map(([word, count]) => (
                <Badge key={word} variant="secondary">
                  {word} · {count}
                </Badge>
              ))}
              {!stats.fillerCounts.length && (
                <p className="text-sm text-muted-foreground">Clean delivery, no common fillers found.</p>
              )}
            </div>
            {stats.fillerHits.length > 0 && (
              <div className="max-h-64 space-y-1 overflow-y-auto">
                {stats.fillerHits.slice(0, 60).map((h, i) => (
                  <button
                    key={i}
                    onClick={() => onSeek(h.time)}
                    className="flex w-full gap-2 rounded-md p-1 text-left text-xs hover:bg-muted"
                  >
                    <span className="font-mono text-muted-foreground">{formatTime(h.time)}</span>
                    <span className="truncate">
                      <span className="font-semibold">{h.word}</span> in "{h.line.slice(0, 70)}"
                    </span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Pacing flags</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Dead air over 3 seconds</p>
              {stats.gaps.length ? (
                <div className="mt-1 space-y-1">
                  {stats.gaps.map((g, i) => (
                    <button
                      key={i}
                      onClick={() => onSeek(g.time)}
                      className="flex w-full justify-between rounded-md p-1 text-xs hover:bg-muted"
                    >
                      <span className="font-mono text-muted-foreground">{formatTime(g.time)}</span>
                      <span>{g.length.toFixed(1)}s pause</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No long pauses in the current cut.</p>
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-muted-foreground">Monologues over 2 minutes</p>
              {stats.monologues.length ? (
                <div className="mt-1 space-y-1">
                  {stats.monologues.map((m, i) => (
                    <button
                      key={i}
                      onClick={() => onSeek(m.time)}
                      className="flex w-full justify-between rounded-md p-1 text-xs hover:bg-muted"
                    >
                      <span className="font-mono text-muted-foreground">{formatTime(m.time)}</span>
                      <span>
                        {m.speaker} for {formatTime(m.length)}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Good back and forth, no long solo stretches.</p>
              )}
            </div>
            <div className="text-xs text-muted-foreground">
              {stats.keptCount} lines kept, {stats.removedCount} cut, {stats.highlights.length} marked as highlights.
            </div>
          </CardContent>
        </Card>
      </div>

      {stats.highlights.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your highlights</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {stats.highlights.map((h) => (
              <Button
                key={h.id}
                variant="ghost"
                className="h-auto w-full justify-start whitespace-normal text-left text-sm"
                onClick={() => onSeek(Number(h.start_time))}
              >
                <span className="mr-2 font-mono text-xs text-muted-foreground">{formatTime(Number(h.start_time))}</span>
                {(h.edited_text ?? h.text).slice(0, 140)}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
