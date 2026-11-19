import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { upcomingSessions, type WebinarSchedule } from "@/lib/webinarSchedule";

type PublicWebinar = WebinarSchedule & { title: string; subtitle?: string; description?: string; presenter?: string };

export default function WebinarRegister() {
  const { slug = "" } = useParams();
  const nav = useNavigate();
  const [w, setW] = useState<PublicWebinar | null | undefined>(undefined);
  const [pick, setPick] = useState<string>("");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => { supabase.rpc("get_public_webinar", { _slug: slug }).then(({ data }) => setW((data as any) ?? null)); }, [slug]);
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  const sessions = useMemo(() => (w ? upcomingSessions(w, new Date(), 4) : []), [w, Math.floor(now.getTime() / 60000)]);
  useEffect(() => { if (sessions[0] && !sessions.some((s) => s.toISOString() === pick)) setPick(sessions[0].toISOString()); }, [sessions, pick]);

  if (w === undefined) return <div className="min-h-screen bg-background" />;
  if (!w) return <div className="min-h-screen grid place-items-center text-muted-foreground">This webinar is not available.</div>;

  const left = pick ? Math.max(0, new Date(pick).getTime() - now.getTime()) : 0;
  const hh = Math.floor(left / 3.6e6), mm = Math.floor(left / 6e4) % 60, ss = Math.floor(left / 1000) % 60;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(""); setBusy(true);
    const { data, error } = await supabase.rpc("register_webinar", { _slug: slug, _name: form.name, _email: form.email, _phone: form.phone, _session_start: pick });
    setBusy(false);
    if (error || !data) return setErr(error?.message.includes("email") ? "Please enter a valid email." : "Could not save your seat. Please try again.");
    void supabase.functions.invoke("webinar-reminders", { body: { action: "confirm", token: data } });
    nav(`/webinar/room/${data}`);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto max-w-5xl px-6 py-16 grid gap-10 md:grid-cols-2 items-start">
        <div>
          <p className="text-sm uppercase tracking-widest text-primary font-semibold">Free training</p>
          <h1 className="mt-3 text-4xl md:text-5xl font-bold leading-tight">{w.title}</h1>
          {w.subtitle && <p className="mt-4 text-lg text-muted-foreground">{w.subtitle}</p>}
          {w.presenter && <p className="mt-6 font-medium">With {w.presenter}</p>}
          {w.description && <p className="mt-6 whitespace-pre-line text-muted-foreground">{w.description}</p>}
        </div>
        <form onSubmit={submit} className="rounded-2xl border bg-card p-6 shadow-lg space-y-4">
          <p className="text-sm text-muted-foreground">Next session starts in</p>
          <p className="text-4xl font-bold tabular-nums">{String(hh).padStart(2, "0")}:{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</p>
          <div className="grid gap-2">
            {sessions.map((s) => (
              <button type="button" key={s.toISOString()} onClick={() => setPick(s.toISOString())}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${pick === s.toISOString() ? "border-primary bg-primary/10" : ""}`}>
                {s.toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
              </button>
            ))}
          </div>
          <Input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={120} />
          <Input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} />
          <Input placeholder="Mobile (optional, for text reminders)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} maxLength={30} />
          {err && <p className="text-sm text-destructive">{err}</p>}
          <Button type="submit" className="w-full" size="lg" disabled={busy || !pick}>{busy ? "Saving..." : "Save my seat"}</Button>
        </form>
      </section>
    </main>
  );
}
