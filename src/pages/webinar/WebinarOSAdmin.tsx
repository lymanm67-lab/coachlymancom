import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MomentsEditor } from "./admin/MomentsEditor";
import { HostPanel } from "./admin/HostPanel";
import { ReportPanel } from "./admin/ReportPanel";
import { ChallengesPanel } from "./admin/ChallengesPanel";
import { SetupGuide } from "./admin/SetupGuide";
import { WaitlistPanel } from "./admin/WaitlistPanel";

const blank = { id: "", slug: "", title: "", subtitle: "", description: "", presenter: "", video_path: "", duration_minutes: 60,
  schedule_type: "jit", jit_interval_minutes: 15, daily_times: "19:00", fixed_times: "", replay_hours: 48,
  offer_title: "", offer_url: "", offer_at_minute: 45, published: false,
  reminders_enabled: true, sms_enabled: false, ai_notes: "", challenge_id: "", challenge_day: "" as number | string };
type Form = typeof blank;
const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="grid gap-1 text-sm"><span className="font-medium">{t}</span>{children}</label>;

export default function WebinarOSAdmin() {
  const { checking, isAdmin } = useRequireAdmin();
  const { toast } = useToast();
  const [list, setList] = useState<any[]>([]);
  const [counts, setCounts] = useState<Record<string, { reg: number; joined: number }>>({});
  const [f, setF] = useState<Form>(blank);
  const [uploading, setUploading] = useState(false);
  const [open, setOpen] = useState<any | null>(null);
  const [challenges, setChallenges] = useState<any[]>([]);

  const load = async () => {
    const { data } = await supabase.from("webinars").select("*").order("created_at", { ascending: false });
    setList(data ?? []);
    const { data: ch } = await supabase.from("webinar_challenges").select("id,title").order("created_at", { ascending: false });
    setChallenges(ch ?? []);
    const { data: regs } = await supabase.from("webinar_registrants").select("webinar_id,joined_at");
    const c: Record<string, { reg: number; joined: number }> = {};
    (regs ?? []).forEach((r) => { c[r.webinar_id] ??= { reg: 0, joined: 0 }; c[r.webinar_id].reg++; if (r.joined_at) c[r.webinar_id].joined++; });
    setCounts(c);
  };
  useEffect(() => { if (isAdmin) void load(); }, [isAdmin]);
  if (checking || !isAdmin) return null;

  const edit = (w: any) => setF({ ...blank, ...w, subtitle: w.subtitle ?? "", description: w.description ?? "", presenter: w.presenter ?? "",
    video_path: w.video_path ?? "", ai_notes: w.ai_notes ?? "", challenge_id: w.challenge_id ?? "", challenge_day: w.challenge_day ?? "", offer_title: w.offer_title ?? "", offer_url: w.offer_url ?? "", offer_at_minute: w.offer_at_minute ?? 45,
    daily_times: (w.daily_times ?? []).join(", "), fixed_times: (w.fixed_times ?? []).map((x: string) => x.slice(0, 16)).join(", ") });

  const save = async () => {
    const slug = (f.slug || f.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!f.title || !slug) return toast({ title: "Add a title", variant: "destructive" });
    const row = { slug, title: f.title, subtitle: f.subtitle || null, description: f.description || null, presenter: f.presenter || null,
      video_path: f.video_path || null, duration_minutes: Number(f.duration_minutes), schedule_type: f.schedule_type,
      jit_interval_minutes: Number(f.jit_interval_minutes), replay_hours: Number(f.replay_hours),
      daily_times: f.daily_times.split(",").map((s) => s.trim()).filter(Boolean),
      fixed_times: f.fixed_times.split(",").map((s) => s.trim()).filter(Boolean).map((s) => new Date(s).toISOString()),
      offer_title: f.offer_title || null, offer_url: f.offer_url || null, offer_at_minute: Number(f.offer_at_minute), published: f.published,
      reminders_enabled: f.reminders_enabled, sms_enabled: f.sms_enabled, ai_notes: f.ai_notes || null,
      challenge_id: f.challenge_id || null, challenge_day: f.challenge_day === "" ? null : Number(f.challenge_day) };
    const { error } = f.id ? await supabase.from("webinars").update(row).eq("id", f.id) : await supabase.from("webinars").insert(row);
    if (error) return toast({ title: "Not saved", description: error.message, variant: "destructive" });
    toast({ title: "Saved" }); setF(blank); void load();
  };

  const upload = async (file: File) => {
    setUploading(true);
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]+/g, "-")}`;
    const { error } = await supabase.storage.from("webinar-videos").upload(path, file);
    setUploading(false);
    if (error) return toast({ title: "Upload failed", description: error.message, variant: "destructive" });
    setF((p) => ({ ...p, video_path: path }));
    const v = document.createElement("video"); v.preload = "metadata"; v.src = URL.createObjectURL(file);
    v.onloadedmetadata = () => setF((p) => ({ ...p, duration_minutes: Math.ceil(v.duration / 60) }));
  };


  return (
    <main className="mx-auto max-w-6xl px-4 py-10 grid gap-8 lg:grid-cols-[1fr_380px]">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">WebinarOS™</h1>
        <p className="text-muted-foreground">Automated webinars that run like live events.</p>
        <SetupGuide />
        {list.map((w) => (
          <div key={w.id} className="rounded-xl border bg-card p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-semibold">{w.title} {!w.published && <span className="text-xs text-muted-foreground">(draft)</span>}</p>
              <p className="text-sm text-muted-foreground">{counts[w.id]?.reg ?? 0} registered · {counts[w.id]?.joined ?? 0} showed up
                {counts[w.id]?.reg ? ` (${((100 * counts[w.id].joined) / counts[w.id].reg).toFixed(1)}%)` : ""}</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" asChild><a href={`/webinar/${w.slug}`} target="_blank" rel="noreferrer">Open page</a></Button>
              <Button size="sm" variant={open?.id === w.id ? "default" : "secondary"} onClick={() => setOpen(open?.id === w.id ? null : w)}>Manage</Button>
              <Button size="sm" onClick={() => edit(w)}>Edit</Button>
            </div>
          </div>
        ))}
        {!list.length && <p className="text-muted-foreground">No webinars yet. Create one on the right.</p>}
        {open && (
          <div className="rounded-xl border bg-card p-4">
            <p className="font-semibold mb-3">{open.title}</p>
            <Tabs defaultValue="report">
              <TabsList className="flex-wrap h-auto">
                <TabsTrigger value="report">Results</TabsTrigger>
                <TabsTrigger value="moments">Timed moments</TabsTrigger>
                <TabsTrigger value="host">Chat, questions and reminders</TabsTrigger>
              </TabsList>
              <TabsContent value="report"><ReportPanel webinar={open} /></TabsContent>
              <TabsContent value="moments"><MomentsEditor webinarId={open.id} /></TabsContent>
              <TabsContent value="host"><HostPanel webinar={open} /></TabsContent>
            </Tabs>
          </div>
        )}
        <div className="rounded-xl border bg-card p-4">
          <p className="font-semibold mb-1">Waitlist</p>
          <p className="text-sm text-muted-foreground mb-3">People who joined from the landing pages while a webinar was coming soon.</p>
          <WaitlistPanel webinars={list} />
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="font-semibold mb-3">Multi-day challenges</p>
          <ChallengesPanel webinars={list} onChange={load} />
        </div>
      </section>
      <aside className="rounded-xl border bg-card p-5 space-y-3 h-fit">
        <h2 className="font-semibold text-lg">{f.id ? "Edit webinar" : "New webinar"}</h2>
        <L t="Title"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></L>
        <L t="Web address name"><Input placeholder="auto from title" value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} /></L>
        <L t="Subtitle"><Input value={f.subtitle} onChange={(e) => setF({ ...f, subtitle: e.target.value })} /></L>
        <L t="Presenter"><Input value={f.presenter} onChange={(e) => setF({ ...f, presenter: e.target.value })} /></L>
        <L t="Description"><Textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></L>
        <L t={`Video ${f.video_path ? "(uploaded)" : ""}`}><Input type="file" accept="video/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} /></L>
        <L t="Length (minutes)"><Input type="number" value={f.duration_minutes} onChange={(e) => setF({ ...f, duration_minutes: +e.target.value })} /></L>
        <L t="Schedule">
          <select className="rounded-md border bg-background px-3 py-2" value={f.schedule_type} onChange={(e) => setF({ ...f, schedule_type: e.target.value })}>
            <option value="jit">Starts soon (every few minutes)</option><option value="daily">Same times every day</option><option value="fixed">Specific dates</option>
          </select>
        </L>
        {f.schedule_type === "jit" && <L t="Start every (minutes)"><Input type="number" value={f.jit_interval_minutes} onChange={(e) => setF({ ...f, jit_interval_minutes: +e.target.value })} /></L>}
        {f.schedule_type === "daily" && <L t="Daily times, New York time (e.g. 12:00, 19:00)"><Input value={f.daily_times} onChange={(e) => setF({ ...f, daily_times: e.target.value })} /></L>}
        {f.schedule_type === "fixed" && <L t="Dates (e.g. 2026-12-03T19:00, comma separated)"><Input value={f.fixed_times} onChange={(e) => setF({ ...f, fixed_times: e.target.value })} /></L>}
        <L t="Replay available (hours)"><Input type="number" value={f.replay_hours} onChange={(e) => setF({ ...f, replay_hours: +e.target.value })} /></L>
        <L t="Offer title"><Input value={f.offer_title} onChange={(e) => setF({ ...f, offer_title: e.target.value })} /></L>
        <L t="Offer link"><Input value={f.offer_url} onChange={(e) => setF({ ...f, offer_url: e.target.value })} /></L>
        <L t="Show offer at minute"><Input type="number" value={f.offer_at_minute} onChange={(e) => setF({ ...f, offer_at_minute: +e.target.value })} /></L>
        <L t="Answer notes for the Ask tab (what the AI may say)"><Textarea rows={4} placeholder="Leave empty to hide the Ask tab" value={f.ai_notes} onChange={(e) => setF({ ...f, ai_notes: e.target.value })} /></L>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.reminders_enabled} onChange={(e) => setF({ ...f, reminders_enabled: e.target.checked })} /> Email reminders</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.sms_enabled} onChange={(e) => setF({ ...f, sms_enabled: e.target.checked })} /> Text reminders (1 hour before and when live)</label>
        <L t="Part of a challenge">
          <select className="rounded-md border bg-background px-3 py-2" value={f.challenge_id} onChange={(e) => setF({ ...f, challenge_id: e.target.value })}>
            <option value="">None</option>{challenges.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </L>
        {f.challenge_id && <L t="Day number"><Input type="number" value={f.challenge_day} onChange={(e) => setF({ ...f, challenge_day: e.target.value })} /></L>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Published</label>
        <div className="flex gap-2"><Button onClick={save} disabled={uploading}>Save</Button>{f.id && <Button variant="ghost" onClick={() => setF(blank)}>Cancel</Button>}</div>
      </aside>
    </main>
  );
}
