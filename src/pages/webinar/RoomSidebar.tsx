import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface Moment {
  id: string; at_second: number; kind: "offer" | "poll" | "handout" | "chat"; title: string | null; body: string | null;
  url: string | null; author: string | null; options: string[]; countdown_minutes: number | null; locked?: boolean;
}
export interface ChatMsg { id: string; name: string; message: string; is_host: boolean; created_at: string }

interface Props {
  token: string; moments: Moment[]; playedSec: number; position: number; chat: ChatMsg[];
  totals: Record<string, number[]>; mine: Record<string, number>; sessionStart: string; hasAi: boolean; now: Date;
  onClickOffer: () => void; onVoted: (id: string, choice: number) => void;
}
const call = (body: Record<string, unknown>) => supabase.functions.invoke("webinar-room", { body });
const clock = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

export function RoomSidebar(p: Props) {
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  const [q, setQ] = useState("");
  const [answers, setAnswers] = useState<{ q: string; a: string }[]>([]);
  const [asking, setAsking] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const start = new Date(p.sessionStart).getTime();

  const played = p.moments.filter((m) => m.at_second <= p.playedSec && !m.locked);
  const offer = [...played].reverse().find((m) => m.kind === "offer");
  const poll = [...played].reverse().find((m) => m.kind === "poll");
  const handouts = played.filter((m) => m.kind === "handout");

  // real chat plus scripted lines that have "happened" by now
  const timeline = useMemo(() => {
    const scripted = played.filter((m) => m.kind === "chat").map((m) => ({
      id: m.id, name: m.author || "Guest", message: m.body || "", is_host: false, created_at: new Date(start + m.at_second * 1000).toISOString(),
    }));
    return [...scripted, ...p.chat].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-150);
  }, [played.length, p.chat, start]); // eslint-disable-line
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }); }, [timeline.length]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (!text.trim()) return;
    const { data, error } = await call({ token: p.token, action: "chat", message: text });
    if (error || data?.error) return setNote(data?.error || "Message not sent. Try again.");
    setText(""); setNote("");
  };
  const ask = async (e: React.FormEvent) => {
    e.preventDefault(); if (q.trim().length < 3) return;
    setAsking(true);
    const { data, error } = await call({ token: p.token, action: "ask", question: q });
    setAsking(false);
    setAnswers((a) => [...a, { q, a: error || data?.error ? (data?.error || "Could not answer right now. Please try again.") : data.answer }]);
    setQ("");
  };
  const vote = async (id: string, c: number) => { p.onVoted(id, c); await call({ token: p.token, action: "vote", moment_id: id, choice: c }); };

  const offerEnds = offer?.countdown_minutes ? start + (offer.at_second + offer.countdown_minutes * 60) * 1000 : null;
  const offerLeft = offerEnds ? offerEnds - p.now.getTime() : null;

  return (
    <aside className="space-y-3">
      {offer && (
        <div className="rounded-xl border border-primary bg-primary/10 p-4 space-y-2">
          <p className="text-lg font-semibold">{offer.title || "Special offer"}</p>
          {offer.body && <p className="text-sm text-muted-foreground whitespace-pre-line">{offer.body}</p>}
          {offerLeft !== null && offerLeft <= 0 ? <p className="text-sm font-medium">This offer has closed.</p> : (
            <>
              {offerLeft !== null && <p className="text-sm font-semibold tabular-nums">Ends in {clock(offerLeft)}</p>}
              {offer.url && <Button asChild className="w-full" onClick={p.onClickOffer}><a href={offer.url} target="_blank" rel="noreferrer">Claim it now</a></Button>}
            </>
          )}
        </div>
      )}
      {poll && (
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <p className="font-semibold">{poll.title || "Quick poll"}</p>
          {poll.options.map((o, i) => {
            const t = p.totals[poll.id] ?? []; const all = t.reduce((s, n) => s + (n ?? 0), 0);
            const share = all ? Math.round((1000 * (t[i] ?? 0)) / all) / 10 : 0;
            const voted = p.mine[poll.id] !== undefined;
            return (
              <button key={i} disabled={voted} onClick={() => vote(poll.id, i)}
                className={`relative w-full overflow-hidden rounded-md border px-3 py-2 text-left text-sm ${p.mine[poll.id] === i ? "border-primary" : ""}`}>
                {voted && <span className="absolute inset-y-0 left-0 bg-primary/20" style={{ width: `${share}%` }} />}
                <span className="relative flex justify-between gap-2"><span>{o}</span>{voted && <span className="tabular-nums">{share}%</span>}</span>
              </button>
            );
          })}
        </div>
      )}
      {handouts.length > 0 && (
        <div className="rounded-xl border bg-card p-4 space-y-2">
          <p className="font-semibold">Handouts</p>
          {handouts.map((h) => <a key={h.id} href={h.url ?? "#"} target="_blank" rel="noreferrer" className="block text-sm text-primary underline">{h.title || "Download"}</a>)}
        </div>
      )}
      <Tabs defaultValue="chat" className="rounded-xl border bg-card p-3">
        <TabsList className="w-full">
          <TabsTrigger value="chat" className="flex-1">Chat</TabsTrigger>
          {p.hasAi && <TabsTrigger value="ask" className="flex-1">Ask a question</TabsTrigger>}
        </TabsList>
        <TabsContent value="chat" className="space-y-2">
          <div ref={box} className="h-80 overflow-y-auto space-y-2 pr-1 text-sm">
            {timeline.map((m) => (
              <p key={m.id}><span className={`font-semibold ${m.is_host ? "text-primary" : ""}`}>{m.name}{m.is_host ? " (host)" : ""}:</span> {m.message}</p>
            ))}
            {!timeline.length && <p className="text-muted-foreground">Say hello and tell us where you're watching from.</p>}
          </div>
          <form onSubmit={send} className="flex gap-2">
            <Input value={text} maxLength={500} onChange={(e) => setText(e.target.value)} placeholder="Type a message" aria-label="Chat message" />
            <Button type="submit">Send</Button>
          </form>
          {note && <p className="text-xs text-destructive">{note}</p>}
        </TabsContent>
        {p.hasAi && (
          <TabsContent value="ask" className="space-y-2">
            <div className="h-80 overflow-y-auto space-y-3 pr-1 text-sm">
              {answers.map((x, i) => (<div key={i}><p className="font-semibold">You: {x.q}</p><p className="text-muted-foreground whitespace-pre-line">{x.a}</p></div>))}
              {!answers.length && <p className="text-muted-foreground">Ask anything about today's topic. You'll get an answer right away.</p>}
            </div>
            <form onSubmit={ask} className="flex gap-2">
              <Input value={q} maxLength={400} onChange={(e) => setQ(e.target.value)} placeholder="Your question" aria-label="Your question" />
              <Button type="submit" disabled={asking}>{asking ? "..." : "Ask"}</Button>
            </form>
          </TabsContent>
        )}
      </Tabs>
    </aside>
  );
}
