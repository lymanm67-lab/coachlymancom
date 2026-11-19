import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const fmt = (iso: string) => new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Host chat for a session, attendee questions with AI answers, and reminder log. */
export function HostPanel({ webinar }: { webinar: any }) {
  const { toast } = useToast();
  const [sessions, setSessions] = useState<string[]>([]);
  const [session, setSession] = useState("");
  const [chat, setChat] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [log, setLog] = useState<any[]>([]);
  const [testTo, setTestTo] = useState("Lymanm67@gmail.com");
  const [testKind, setTestKind] = useState("confirm");

  useEffect(() => {
    void (async () => {
      const { data } = await supabase.from("webinar_registrants").select("id,session_start").eq("webinar_id", webinar.id).order("session_start", { ascending: false }).limit(1000);
      const s = [...new Set((data ?? []).map((r) => r.session_start))].slice(0, 30);
      setSessions(s); setSession((cur) => cur || s[0] || "");
      const ids = (data ?? []).map((r) => r.id).slice(0, 500);
      const { data: q } = await supabase.from("webinar_questions").select("question,answer,created_at").eq("webinar_id", webinar.id).order("created_at", { ascending: false }).limit(50);
      setQuestions(q ?? []);
      if (ids.length) {
        const { data: m } = await supabase.from("webinar_messages").select("kind,channel,variant,error,sent_at").in("registrant_id", ids).order("sent_at", { ascending: false }).limit(300);
        setLog(m ?? []);
      } else setLog([]);
    })();
  }, [webinar.id]);

  const loadChat = async () => {
    if (!session) return setChat([]);
    const { data } = await supabase.from("webinar_chat").select("*").eq("webinar_id", webinar.id).eq("session_start", session).order("created_at").limit(300);
    setChat(data ?? []);
  };
  useEffect(() => { void loadChat(); const t = setInterval(loadChat, 8000); return () => clearInterval(t); }, [session]); // eslint-disable-line

  const post = async () => {
    if (!msg.trim() || !session) return;
    const { error } = await supabase.from("webinar_chat").insert({ webinar_id: webinar.id, session_start: session, name: webinar.presenter || "Host", message: msg.trim().slice(0, 500), is_host: true });
    if (error) return toast({ title: "Not posted", description: error.message, variant: "destructive" });
    setMsg(""); void loadChat();
  };
  const hide = async (id: string, hidden: boolean) => { await supabase.from("webinar_chat").update({ hidden }).eq("id", id); void loadChat(); };
  const test = async () => {
    const { data, error } = await supabase.functions.invoke("webinar-reminders", { body: { action: "test", email: testTo, kind: testKind, title: webinar.title } });
    toast(error || data?.error ? { title: "Test not sent", description: data?.error ?? "Try again", variant: "destructive" } : { title: "Sent version A and B", description: testTo });
  };

  type Tally = { A: number; B: number; failed: number };
  const summary = log.reduce<Record<string, Tally>>((acc, m) => {
    const k = `${m.kind} ${m.channel}`; acc[k] ??= { A: 0, B: 0, failed: 0 };
    if (m.error) acc[k].failed++; else acc[k][m.variant === "B" ? "B" : "A"]++; return acc;
  }, {});

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="space-y-2">
        <h3 className="font-semibold">Live chat</h3>
        <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={session} onChange={(e) => setSession(e.target.value)} aria-label="Session">
          {sessions.map((s) => <option key={s} value={s}>{fmt(s)}</option>)}
          {!sessions.length && <option value="">No sessions yet</option>}
        </select>
        <div className="h-72 overflow-y-auto rounded-lg border p-3 space-y-1 text-sm">
          {chat.map((c) => (
            <div key={c.id} className={`flex justify-between gap-2 ${c.hidden ? "opacity-40" : ""}`}>
              <p><span className="font-semibold">{c.name}{c.is_host ? " (host)" : ""}:</span> {c.message}</p>
              <button className="text-xs text-muted-foreground underline" onClick={() => hide(c.id, !c.hidden)}>{c.hidden ? "Show" : "Hide"}</button>
            </div>
          ))}
          {!chat.length && <p className="text-muted-foreground">No messages in this session.</p>}
        </div>
        <div className="flex gap-2"><Input value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Reply as host" /><Button onClick={post} disabled={!session}>Post</Button></div>
      </section>
      <section className="space-y-2">
        <h3 className="font-semibold">Questions answered by AI</h3>
        <div className="h-72 overflow-y-auto rounded-lg border p-3 space-y-3 text-sm">
          {questions.map((q, i) => (<div key={i}><p className="font-medium">{q.question}</p><p className="text-muted-foreground">{q.answer}</p></div>))}
          {!questions.length && <p className="text-muted-foreground">No questions yet. Add answer notes in the webinar settings to turn on the Ask tab.</p>}
        </div>
      </section>
      <section className="space-y-2 lg:col-span-2">
        <h3 className="font-semibold">Reminders sent</h3>
        <div className="grid gap-2 sm:grid-cols-3 text-sm">
          {Object.entries(summary).map(([k, v]) => (
            <div key={k} className="rounded-lg border p-3"><p className="font-medium capitalize">{k}</p><p className="text-muted-foreground">A {v.A} · B {v.B}{v.failed ? ` · ${v.failed} failed` : ""}</p></div>
          ))}
          {!log.length && <p className="text-muted-foreground">Nothing sent yet.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <select className="rounded-md border bg-background px-3 py-2 text-sm" value={testKind} onChange={(e) => setTestKind(e.target.value)} aria-label="Reminder to test">
            <option value="confirm">Confirmation</option><option value="24h">24 hours before</option><option value="1h">1 hour before</option>
            <option value="live">We're live</option><option value="missed">Missed it replay</option><option value="ending">Replay ending</option>
          </select>
          <Input className="max-w-xs" value={testTo} onChange={(e) => setTestTo(e.target.value)} aria-label="Send test to" />
          <Button variant="outline" onClick={test}>Send test (A and B)</Button>
        </div>
      </section>
    </div>
  );
}
