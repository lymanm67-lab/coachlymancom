import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

const KINDS = { offer: "Offer pop-up", poll: "Poll", handout: "Handout link", chat: "Scripted chat line" } as const;
type Kind = keyof typeof KINDS;
const empty = { kind: "chat" as Kind, minute: "1:00", title: "", body: "", url: "", author: "", options: "", countdown_minutes: "" };
const toSec = (mmss: string) => { const [m, s] = mmss.split(":").map((x) => Number(x) || 0); return Math.max(0, m * 60 + (s || 0)); };
const toMmss = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

export function MomentsEditor({ webinarId }: { webinarId: string }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState(empty);
  const load = async () => {
    const { data } = await supabase.from("webinar_moments").select("*").eq("webinar_id", webinarId).order("at_second");
    setRows(data ?? []);
  };
  useEffect(() => { void load(); }, [webinarId]); // eslint-disable-line

  const add = async () => {
    const options = f.options.split("\n").map((s) => s.trim()).filter(Boolean);
    if (f.kind === "poll" && options.length < 2) return toast({ title: "Add at least two poll choices", variant: "destructive" });
    if (f.kind === "chat" && !f.body.trim()) return toast({ title: "Write the chat line", variant: "destructive" });
    if ((f.kind === "offer" || f.kind === "handout") && !/^https?:\/\//.test(f.url)) return toast({ title: "Add a full link starting with https://", variant: "destructive" });
    const { error } = await supabase.from("webinar_moments").insert({
      webinar_id: webinarId, kind: f.kind, at_second: toSec(f.minute), title: f.title || null, body: f.body || null,
      url: f.url || null, author: f.author || null, options, countdown_minutes: f.countdown_minutes ? Number(f.countdown_minutes) : null,
    });
    if (error) return toast({ title: "Not saved", description: error.message, variant: "destructive" });
    setF({ ...empty, kind: f.kind }); void load();
  };
  const remove = async (id: string) => { await supabase.from("webinar_moments").delete().eq("id", id); void load(); };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Things that pop up at set times in the video. Offers and handouts stay hidden from viewers until their time.</p>
        {rows.map((m) => (
          <div key={m.id} className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm">
            <div>
              <p className="font-medium"><span className="tabular-nums">{toMmss(m.at_second)}</span> · {KINDS[m.kind as Kind]}{m.title ? `: ${m.title}` : ""}</p>
              {m.kind === "chat" && <p className="text-muted-foreground">{m.author || "Guest"}: {m.body}</p>}
              {m.kind === "poll" && <p className="text-muted-foreground">{m.options.join(" / ")}</p>}
              {m.countdown_minutes && <p className="text-muted-foreground">Countdown {m.countdown_minutes} min</p>}
            </div>
            <Button size="sm" variant="ghost" onClick={() => remove(m.id)}>Remove</Button>
          </div>
        ))}
        {!rows.length && <p className="text-sm text-muted-foreground">No timed moments yet.</p>}
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as Kind })} aria-label="Moment type">
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <Input value={f.minute} onChange={(e) => setF({ ...f, minute: e.target.value })} placeholder="Time in video, e.g. 12:30" aria-label="Time in video" />
        {f.kind === "chat" && <Input value={f.author} onChange={(e) => setF({ ...f, author: e.target.value })} placeholder="Name shown, e.g. Tasha M." />}
        {f.kind !== "chat" && <Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder={f.kind === "poll" ? "Poll question" : "Title"} />}
        {(f.kind === "chat" || f.kind === "offer") && <Textarea rows={3} value={f.body} onChange={(e) => setF({ ...f, body: e.target.value })} placeholder={f.kind === "chat" ? "Chat message" : "Short offer details"} />}
        {(f.kind === "offer" || f.kind === "handout") && <Input value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} placeholder="https://..." />}
        {f.kind === "offer" && <Input type="number" value={f.countdown_minutes} onChange={(e) => setF({ ...f, countdown_minutes: e.target.value })} placeholder="Countdown minutes (optional)" />}
        {f.kind === "poll" && <Textarea rows={4} value={f.options} onChange={(e) => setF({ ...f, options: e.target.value })} placeholder={"One choice per line"} />}
        <Button className="w-full" onClick={add}>Add moment</Button>
      </div>
    </div>
  );
}
