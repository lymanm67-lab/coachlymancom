import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { EbnLevel } from "@/hooks/useEbnMember";

const inputCls = "mt-1 bg-white text-stone-900";
const card = "rounded-2xl border border-emerald-800/60 bg-emerald-950/40 p-5";
const call = async (body: Record<string, unknown>) => {
  const { data, error } = await supabase.functions.invoke("ebn-hub", { body });
  if (error || data?.error) throw new Error(data?.error || "Something went wrong.");
  return data;
};
const LEVEL_INFO: Record<EbnLevel, string> = {
  viewer: "Viewer: sees members-only reports",
  contributor: "Contributor: can send photos, reports and events",
  editor: "Editor: can also suggest edits to hub items",
  approver: "Approver: reviews and approves submissions",
  webmaster: "Webmaster: full control, posts go live right away",
};

async function resizeImage(file: File, max = 2400): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9));
}

async function submit(kind: string, title: string, payload: Record<string, unknown>, file_paths: string[] = []) {
  const { data: u } = await supabase.auth.getUser();
  const { data, error } = await supabase.from("ebn_submissions").insert({ user_id: u.user!.id, kind, title, payload: payload as any, file_paths }).select("id").single();
  if (error) throw error;
  call({ action: "notify", id: data.id }).catch(() => {});
}

/* ---------- Member forms ---------- */
export function SubmitForms({ rank, onDone, initialTab = "photo" }: { rank: number; onDone: () => void; initialTab?: "photo" | "report" | "event" | "edit" | "video" }) {
  const [tab, setTab] = useState<"photo" | "report" | "event" | "edit" | "video">(initialTab);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState<Record<string, any>>({});
  const [files, setFiles] = useState<FileList | null>(null);
  const [albums, setAlbums] = useState<any[]>([]);
  const [targets, setTargets] = useState<any[]>([]);
  const set = (k: string, v: any) => setF((p) => ({ ...p, [k]: v }));
  useEffect(() => {
    supabase.from("ebn_albums").select("id,title").eq("published", true).order("created_at", { ascending: false }).then(({ data }) => setAlbums(data ?? []));
    if (rank >= 3) Promise.all([
      supabase.from("ebn_events").select("id,title").eq("published", true),
      supabase.from("ebn_agendas").select("id,title,meeting_date").eq("published", true),
      supabase.from("ebn_tbar_updates").select("id,title").eq("published", true),
    ]).then(([e, a, t]) => setTargets([
      ...(e.data ?? []).map((r) => ({ table: "ebn_events", id: r.id, label: `Event: ${r.title}` })),
      ...(a.data ?? []).map((r: any) => ({ table: "ebn_agendas", id: r.id, label: `Agenda: ${r.meeting_date} ${r.title}` })),
      ...(t.data ?? []).map((r) => ({ table: "ebn_tbar_updates", id: r.id, label: `T-BAR: ${r.title}` })),
    ]));
  }, [rank]);

  const go = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data: u } = await supabase.auth.getUser();
    const uid = u.user!.id;
    setBusy(true);
    try {
      if (tab === "photo") {
        if (!files?.length) throw new Error("Choose at least one photo.");
        if (!f.album_id && !f.title) throw new Error("Pick an album or name a new one.");
        const paths: string[] = [];
        for (const file of Array.from(files).slice(0, 30)) {
          const path = `submissions/${uid}/${crypto.randomUUID()}.jpg`;
          const { error } = await supabase.storage.from("ebn-media").upload(path, await resizeImage(file), { contentType: "image/jpeg" });
          if (error) throw error;
          paths.push(path);
        }
        const album = albums.find((a) => a.id === f.album_id);
        await submit("photo", album ? `Photos for ${album.title}` : f.title, { album_id: f.album_id || null, caption: f.caption || null, event_date: f.event_date || null }, paths);
      } else if (tab === "report") {
        const file = files?.[0];
        if (!file || !f.title) throw new Error("Add a title and choose a file.");
        if (file.size > 25 * 1024 * 1024) throw new Error("Files must be under 25 MB.");
        const ext = (file.name.split(".").pop() || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "");
        const path = `${uid}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage.from("ebn-reports").upload(path, file, { contentType: file.type || undefined });
        if (error) throw error;
        await submit("report", f.title, { description: f.description || null, file_name: file.name }, [path]);
      } else if (tab === "video") {
        if (!f.title) throw new Error("Add a title.");
        const file = files?.[0];
        const link = (f.embed_url ?? "").trim();
        if (!file && !link) throw new Error("Choose a video file or paste a YouTube or Vimeo link.");
        if (link && !/^https:\/\/(www\.)?(youtube\.com|youtu\.be|m\.youtube\.com|vimeo\.com|player\.vimeo\.com)\//i.test(link)) throw new Error("Links must be from YouTube or Vimeo.");
        const paths: string[] = [];
        if (file) {
          if (file.size > 500 * 1024 * 1024) throw new Error("Videos must be under 500 MB.");
          const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "");
          const path = `submissions/${uid}/${crypto.randomUUID()}.${ext}`;
          toast.info("Uploading video. Keep this page open...");
          const { error } = await supabase.storage.from("ebn-videos").upload(path, file, { contentType: file.type || "video/mp4" });
          if (error) throw error;
          paths.push(path);
        }
        await submit("video", f.title, { description: f.description || null, embed_url: file ? null : link, event_date: f.event_date || null }, paths);
      } else if (tab === "event") {
        if (!f.title) throw new Error("Add a title.");
        const isUpdate = f.type === "update";
        if (!isUpdate && !f.starts_at) throw new Error("Add a start date and time.");
        await submit("event", f.title, {
          type: isUpdate ? "update" : "event", description: f.description || null, location: f.location || null, online_url: f.online_url || null,
          starts_at: f.starts_at ? new Date(f.starts_at).toISOString() : null, ends_at: f.ends_at ? new Date(f.ends_at).toISOString() : null,
        });
      } else {
        const t = targets.find((x) => `${x.table}:${x.id}` === f.target);
        if (!t || !f.change) throw new Error("Pick an item and describe the change.");
        const changes = t.table === "ebn_tbar_updates" ? { body: f.change } : t.table === "ebn_agendas" ? { notes: f.change } : { description: f.change };
        await submit("edit", `Edit: ${t.label}`, { target: t.table, target_id: t.id, changes });
      }
      toast.success("Sent! Lyman or Kateri will review it soon.");
      setF({}); setFiles(null); (e.target as HTMLFormElement).reset(); onDone();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };

  const tabs = [["photo", "Photos"], ["report", "Report"], ["video", "Video"], ["event", "Event or update"], ...(rank >= 3 ? [["edit", "Suggest an edit"]] : [])] as const;
  return (
    <div id="submit" className={`${card} scroll-mt-24`}>
      <h2 className="text-xl font-bold">Send something in</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => <Button key={k} size="sm" variant={tab === k ? "default" : "outline"} className={tab === k ? "" : "bg-white text-stone-900"} onClick={() => { setTab(k as any); setF({}); setFiles(null); }}>{l}</Button>)}
      </div>
      <form onSubmit={go} className="mt-4 space-y-3">
        {tab === "photo" && <>
          <div><Label>Add to album</Label>
            <select className={`w-full rounded-md border p-2 ${inputCls}`} value={f.album_id ?? ""} onChange={(e) => set("album_id", e.target.value)}>
              <option value="">New album</option>{albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
            </select></div>
          {!f.album_id && <div className="grid gap-3 sm:grid-cols-2">
            <div><Label>New album name</Label><Input className={inputCls} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
            <div><Label>Date</Label><Input type="date" className={inputCls} value={f.event_date ?? ""} onChange={(e) => set("event_date", e.target.value)} /></div>
          </div>}
          <div><Label>Caption (optional)</Label><Input className={inputCls} value={f.caption ?? ""} onChange={(e) => set("caption", e.target.value)} /></div>
          <div><Label>Photos (up to 30, full size please)</Label><Input type="file" accept="image/*" multiple className={inputCls} onChange={(e) => setFiles(e.target.files)} /></div>
        </>}
        {tab === "report" && <>
          <div><Label>Report title</Label><Input className={inputCls} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
          <div><Label>Short description</Label><Textarea className={inputCls} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
          <div><Label>File (PDF, Word, Excel or image, under 25 MB)</Label><Input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,image/*" className={inputCls} onChange={(e) => setFiles(e.target.files)} /></div>
          <p className="text-xs opacity-70">Reports stay private. Only Lyman and Kateri can open them unless they share it with members.</p>
        </>}
        {tab === "video" && <>
          <div><Label>Video title</Label><Input className={inputCls} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
          <div><Label>Short description (optional)</Label><Textarea className={inputCls} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
          <div><Label>Date (optional)</Label><Input type="date" className={inputCls} value={f.event_date ?? ""} onChange={(e) => set("event_date", e.target.value)} /></div>
          <div><Label>YouTube or Vimeo link</Label><Input className={inputCls} placeholder="https://youtube.com/..." value={f.embed_url ?? ""} onChange={(e) => set("embed_url", e.target.value)} /></div>
          <div><Label>Or upload a video file (under 500 MB)</Label><Input type="file" accept="video/*" className={inputCls} onChange={(e) => setFiles(e.target.files)} /></div>
          <p className="text-xs opacity-70">Videos go live on the Videos page only after Lyman or Kateri approve them.</p>
        </>}
        {tab === "event" && <>
          <div><Label>Type</Label>
            <select className={`w-full rounded-md border p-2 ${inputCls}`} value={f.type ?? "event"} onChange={(e) => set("type", e.target.value)}>
              <option value="event">Calendar event</option><option value="update">News or T-BAR update</option>
            </select></div>
          <div><Label>Title</Label><Input className={inputCls} value={f.title ?? ""} onChange={(e) => set("title", e.target.value)} /></div>
          {f.type !== "update" && <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>Starts</Label><Input type="datetime-local" className={inputCls} value={f.starts_at ?? ""} onChange={(e) => set("starts_at", e.target.value)} /></div>
              <div><Label>Ends</Label><Input type="datetime-local" className={inputCls} value={f.ends_at ?? ""} onChange={(e) => set("ends_at", e.target.value)} /></div>
            </div>
            <div><Label>Location</Label><Input className={inputCls} value={f.location ?? ""} onChange={(e) => set("location", e.target.value)} /></div>
            <div><Label>Online link (optional)</Label><Input className={inputCls} value={f.online_url ?? ""} onChange={(e) => set("online_url", e.target.value)} /></div>
          </>}
          <div><Label>Details</Label><Textarea rows={4} className={inputCls} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
        </>}
        {tab === "edit" && <>
          <div><Label>Item to change</Label>
            <select className={`w-full rounded-md border p-2 ${inputCls}`} value={f.target ?? ""} onChange={(e) => set("target", e.target.value)}>
              <option value="">Choose...</option>{targets.map((t) => <option key={`${t.table}:${t.id}`} value={`${t.table}:${t.id}`}>{t.label}</option>)}
            </select></div>
          <div><Label>New wording (replaces the description / notes)</Label><Textarea rows={5} className={inputCls} value={f.change ?? ""} onChange={(e) => set("change", e.target.value)} /></div>
        </>}
        <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send for approval"}</Button>
      </form>
    </div>
  );
}

/* ---------- Member's own items + shared reports ---------- */
const badge = (s: string) => s === "approved" ? "bg-emerald-600" : s === "rejected" ? "bg-red-700" : "bg-amber-600";

export function MySubmissions({ refresh }: { refresh: number }) {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) =>
      supabase.from("ebn_submissions").select("*").eq("user_id", data.user!.id).order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? [])));
  }, [refresh]);
  return (
    <div className={card}>
      <h2 className="text-xl font-bold">My submissions</h2>
      {!rows.length && <p className="mt-2 text-sm opacity-70">Nothing sent yet.</p>}
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-black/20 px-3 py-2 text-sm">
            <span><b className="capitalize">{r.kind}</b> · {r.title}{r.review_note && <span className="block text-xs opacity-80">Note: {r.review_note}</span>}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold capitalize text-white ${badge(r.status)}`}>{r.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const openFiles = async (id: string) => {
  try { const { urls } = await call({ action: "file_urls", id }); urls.forEach((u: string) => window.open(u, "_blank", "noopener")); }
  catch (e: any) { toast.error(e.message); }
};

export function SharedReports() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    supabase.from("ebn_submissions").select("id,title,payload,reviewed_at").eq("kind", "report").eq("status", "approved").eq("share_with_members", true)
      .order("reviewed_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  }, []);
  return (
    <div className={card}>
      <h2 className="text-xl font-bold">Member reports</h2>
      {!rows.length && <p className="mt-2 text-sm opacity-70">No shared reports yet.</p>}
      <ul className="mt-3 space-y-2">
        {rows.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg bg-black/20 px-3 py-2 text-sm">
            <span>{r.title}{r.payload?.description && <span className="block text-xs opacity-80">{r.payload.description}</span>}</span>
            <Button size="sm" variant="outline" className="bg-white text-stone-900" onClick={() => openFiles(r.id)}>Open</Button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Approval queue (approvers + webmaster) ---------- */
export function ApprovalQueue({ light = false }: { light?: boolean }) {
  const [rows, setRows] = useState<any[]>([]);
  const [members, setMembers] = useState<Record<string, string>>({});
  const [thumbs, setThumbs] = useState<Record<string, string[]>>({});
  const [edit, setEdit] = useState<Record<string, { title?: string; note?: string; share?: boolean }>>({});
  const [showDone, setShowDone] = useState(false);
  const load = useCallback(async () => {
    const q = supabase.from("ebn_submissions").select("*").order("created_at", { ascending: false }).limit(100);
    const { data } = showDone ? await q.neq("status", "pending") : await q.eq("status", "pending");
    setRows(data ?? []);
    const { data: m } = await supabase.from("ebn_member_roles").select("user_id,email,full_name");
    setMembers(Object.fromEntries((m ?? []).map((x) => [x.user_id, x.full_name || x.email])));
    for (const r of (data ?? []).filter((r) => r.kind === "photo" || (r.kind === "event" && r.file_paths?.length))) {
      call({ action: "file_urls", id: r.id }).then(({ urls }) => setThumbs((t) => ({ ...t, [r.id]: urls }))).catch(() => {});
    }
  }, [showDone]);
  useEffect(() => { load(); }, [load]);

  const review = async (r: any, decision: "approve" | "reject") => {
    const e = edit[r.id] ?? {};
    if (decision === "reject" && !e.note && !confirm("Reject without a note to the member?")) return;
    try {
      await call({ action: "review", id: r.id, decision, note: e.note || undefined, share: !!e.share, title: e.title || undefined });
      toast.success(decision === "approve"
        ? (r.kind === "news" || r.kind === "spotlight" ? "Approved. Add it to the page where you want it shown." : "Approved and published.")
        : "Rejected. The sender was told.");
      load();
    } catch (err: any) { toast.error(err.message); }
  };
  const box = light ? "rounded-xl border bg-card p-4" : "rounded-xl border border-emerald-800/60 bg-black/20 p-4";

  return (
    <div className={light ? "" : card}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">Approval queue</h2>
        <label className="flex items-center gap-2 text-sm"><Switch checked={showDone} onCheckedChange={setShowDone} /> Show reviewed</label>
      </div>
      {!rows.length && <p className="mt-3 text-sm opacity-70">{showDone ? "Nothing reviewed yet." : "All caught up. Nothing waiting."}</p>}
      <div className="mt-4 space-y-4">
        {rows.map((r) => {
          const p = r.payload ?? {};
          const e = edit[r.id] ?? {};
          const setE = (k: string, v: any) => setEdit((x) => ({ ...x, [r.id]: { ...x[r.id], [k]: v } }));
          return (
            <div key={r.id} className={box}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <span><b className="capitalize">{r.kind === "event" && p.type === "update" ? "update" : r.kind}</b> from {r.user_id ? (members[r.user_id] ?? "a member") : `${r.submitter_name ?? "Visitor"} (${r.submitter_email ?? "public"}, not a member)`} · {new Date(r.created_at).toLocaleString()}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold capitalize text-white ${badge(r.status)}`}>{r.status}</span>
              </div>
              {r.status === "pending"
                ? <Input className={inputCls} value={e.title ?? r.title} onChange={(ev) => setE("title", ev.target.value)} />
                : <p className="mt-1 font-semibold">{r.title}</p>}
              <div className="mt-2 space-y-1 text-sm opacity-90">
                {p.starts_at && <p>When: {new Date(p.starts_at).toLocaleString()}{p.ends_at ? ` to ${new Date(p.ends_at).toLocaleTimeString()}` : ""}</p>}
                {p.location && <p>Where: {p.location}</p>}
                {p.online_url && <p>Link: {p.online_url}</p>}
                {p.caption && <p>Caption: {p.caption}</p>}
                {p.description && <p className="whitespace-pre-wrap">{p.description}</p>}
                {r.kind === "edit" && <p className="whitespace-pre-wrap">New wording: {Object.values(p.changes ?? {}).join(" ")}</p>}
              </div>
              {thumbs[r.id]?.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{thumbs[r.id].map((u) => <img key={u} src={u} alt="" className="h-24 w-24 rounded-md object-cover" />)}</div>}
              {r.kind === "video" && (p.embed_url ? <a href={p.embed_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm underline">Watch link: {p.embed_url}</a> : <Button size="sm" variant="outline" className="mt-2 bg-white text-stone-900" onClick={() => openFiles(r.id)}>Watch uploaded video</Button>)}
              {r.kind === "report" && <Button size="sm" variant="outline" className="mt-2 bg-white text-stone-900" onClick={() => openFiles(r.id)}>Open report{p.file_name ? `: ${p.file_name}` : ""}</Button>}
              {r.status === "pending" && <>
                {r.kind === "report" && <label className="mt-3 flex items-center gap-2 text-sm"><Switch checked={!!e.share} onCheckedChange={(v) => setE("share", v)} /> Share with signed-in members</label>}
                <Textarea className={`${inputCls} mt-3`} placeholder="Note to the member (optional)" value={e.note ?? ""} onChange={(ev) => setE("note", ev.target.value)} />
                <div className="mt-3 flex gap-2">
                  <Button onClick={() => review(r, "approve")}>Approve</Button>
                  <Button variant="destructive" onClick={() => review(r, "reject")}>Reject</Button>
                </div>
              </>}
              {r.review_note && r.status !== "pending" && <p className="mt-2 text-xs opacity-80">Note: {r.review_note}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Members & invites (webmaster) ---------- */
export function MembersAdmin({ light = false }: { light?: boolean }) {
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState({ email: "", name: "", level: "contributor" as EbnLevel });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    supabase.from("ebn_member_roles").select("*").order("created_at").then(({ data }) => setRows(data ?? []));
  }, []);
  useEffect(() => { load(); }, [load]);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await call({ action: "invite", ...f, origin: window.location.origin });
      toast.success(r.existing ? "They already had an account. Access granted and they were emailed." : "Invite sent.");
      setF({ email: "", name: "", level: f.level }); load();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };
  const change = async (user_id: string, level: EbnLevel) => {
    try { await call({ action: "set_level", user_id, level }); toast.success("Access updated."); load(); } catch (e: any) { toast.error(e.message); }
  };
  const remove = async (user_id: string, email: string) => {
    if (!confirm(`Remove ${email} from the Alumni Bulletin?`)) return;
    try { await call({ action: "remove", user_id }); toast.success("Removed."); load(); } catch (e: any) { toast.error(e.message); }
  };
  const sel = `rounded-md border p-2 ${inputCls}`;

  return (
    <div className={light ? "space-y-4" : `${card} space-y-4`}>
      <h2 className="text-xl font-bold">Members & invites</h2>
      <form onSubmit={invite} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
        <div><Label>Email</Label><Input type="email" required className={inputCls} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><Label>Name</Label><Input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><Label>Access level</Label>
          <select className={`w-full ${sel}`} value={f.level} onChange={(e) => setF({ ...f, level: e.target.value as EbnLevel })}>
            {(Object.keys(LEVEL_INFO) as EbnLevel[]).map((l) => <option key={l} value={l}>{LEVEL_INFO[l]}</option>)}
          </select></div>
        <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send invite"}</Button>
      </form>
      <ul className="space-y-2">
        {rows.map((r) => (
          <li key={r.user_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm">
            <span><b>{r.full_name || r.email}</b>{r.full_name && <span className="opacity-70"> · {r.email}</span>}</span>
            <span className="flex items-center gap-2">
              <select className={sel} value={r.level} onChange={(e) => change(r.user_id, e.target.value as EbnLevel)}>
                {(Object.keys(LEVEL_INFO) as EbnLevel[]).map((l) => <option key={l} value={l} className="capitalize">{l}</option>)}
              </select>
              <Button size="sm" variant="ghost" onClick={() => remove(r.user_id, r.email)}>Remove</Button>
            </span>
          </li>
        ))}
        {!rows.length && <li className="text-sm opacity-70">No members invited yet.</li>}
      </ul>
    </div>
  );
}

/* ---------- Invitations (approvers only) ---------- */
const INVITE_LABEL: Record<string, string> = { tbar: "T-BAR Committee", meetings: "Monthly meetings & events" };

export function InvitationsPanel() {
  const [rows, setRows] = useState<any[]>([]);
  const [f, setF] = useState({ emails: "", name: "", note: "", type: "meetings" as "meetings" | "tbar" });
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => {
    supabase.from("ebn_invitations").select("*").order("created_at", { ascending: false }).limit(200).then(({ data }) => setRows(data ?? []));
  }, []);
  useEffect(() => { load(); }, [load]);

  const emails = f.emails.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
  const dupes = emails.filter((e) => rows.some((r) => r.invite_type === f.type && String(r.email).toLowerCase() === e));

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emails.length) return toast.error("Add at least one email.");
    const bad = emails.filter((x) => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x));
    if (bad.length) return toast.error(`Check these emails: ${bad.join(", ")}`);
    setBusy(true);
    try {
      const r = await call({ action: "send_invitations", emails, type: f.type, name: f.name || undefined, note: f.note || undefined });
      const parts = [`${r.sent.length} sent`];
      if (r.skipped.length) parts.push(`${r.skipped.length} already invited, skipped`);
      if (r.failed.length) parts.push(`${r.failed.length} could not be sent: ${r.failed.join(", ")}`);
      (r.failed.length ? toast.warning : toast.success)(parts.join(" · "));
      setF({ ...f, emails: "", name: "", note: "" }); load();
    } catch (err: any) { toast.error(err.message); } finally { setBusy(false); }
  };

  return (
    <div className={`${card} space-y-4`}>
      <div>
        <h2 className="text-xl font-bold">Send invitations</h2>
        <p className="text-sm text-emerald-300">Personal invites from the chapter. Replies go to ebnakroncanton@gmail.com.</p>
      </div>
      <form onSubmit={send} className="space-y-3">
        <div>
          <Label>Invite them to</Label>
          <div className="mt-1 grid gap-2 sm:grid-cols-2">
            {(["meetings", "tbar"] as const).map((t) => (
              <button type="button" key={t} onClick={() => setF({ ...f, type: t })}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${f.type === t ? "border-amber-400 bg-amber-400/15 font-semibold" : "border-emerald-800"}`}>
                {INVITE_LABEL[t]}
                <span className="block text-xs font-normal opacity-80">{t === "tbar" ? "Button to the committee sign-up page" : "Next meeting Zoom link, events and text reminders"}</span>
              </button>
            ))}
          </div>
        </div>
        <div><Label htmlFor="inv-emails">Emails (one or more, separated by commas or new lines)</Label>
          <Textarea id="inv-emails" rows={3} className={inputCls} value={f.emails} onChange={(e) => setF({ ...f, emails: e.target.value })} placeholder="name@example.com, another@example.com" /></div>
        {dupes.length > 0 && <p className="text-sm text-amber-300">Already invited to {INVITE_LABEL[f.type]}, will be skipped: {dupes.join(", ")}</p>}
        <div><Label htmlFor="inv-name">First name (optional, used when sending to one person)</Label>
          <Input id="inv-name" className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><Label htmlFor="inv-note">Personal note (optional)</Label>
          <Textarea id="inv-note" rows={3} maxLength={1000} className={inputCls} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></div>
        <Button type="submit" disabled={busy || !emails.length}>{busy ? "Sending..." : `Send ${emails.length || ""} invitation${emails.length === 1 ? "" : "s"}`}</Button>
      </form>
      <div>
        <h3 className="font-semibold">Invited so far ({rows.length})</h3>
        <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto text-sm">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-lg border border-emerald-800/60 px-3 py-2">
              <span>
                <b>{r.name || r.email}</b>{r.name && <span className="opacity-70"> · {r.email}</span>}
                <span className="block text-xs opacity-70">Sent by {r.invited_by_name || "the Akron-Canton chapter"}</span>
              </span>
              <span className="opacity-80">{INVITE_LABEL[r.invite_type]} · {new Date(r.created_at).toLocaleDateString()}</span>
            </li>
          ))}
          {!rows.length && <li className="opacity-70">No invitations sent yet.</li>}
        </ul>
      </div>
      <TbarResponses invited={rows.filter((r) => r.invite_type === "tbar")} />
    </div>
  );
}

function TbarResponses({ invited }: { invited: any[] }) {
  const [rows, setRows] = useState<any[] | null>(null);
  useEffect(() => { call({ action: "tbar_responses" }).then((r) => setRows(r.rows)).catch(() => setRows([])); }, []);
  const said = new Set((rows ?? []).map((r) => String(r.email).toLowerCase()));
  const waiting = invited.filter((i) => !said.has(String(i.email).toLowerCase()));
  return (
    <div>
      <h3 className="font-semibold">T-BAR "Count me in" responses ({rows?.length ?? 0})</h3>
      <ul className="mt-2 max-h-80 space-y-1 overflow-y-auto text-sm">
        {(rows ?? []).map((r) => (
          <li key={r.id} className="rounded-lg border border-amber-400/40 px-3 py-2">
            <div className="flex flex-wrap justify-between gap-2">
              <span><b>{r.name}</b> <span className="opacity-70">· {r.email}{r.phone ? ` · ${r.phone}` : ""}</span></span>
              <span className="opacity-80">{new Date(r.created_at).toLocaleDateString()}</span>
            </div>
            <div className="text-amber-300">{r.committee || "No area picked yet"}</div>
            {r.notes && <div className="opacity-80">{r.notes}</div>}
          </li>
        ))}
        {rows && !rows.length && <li className="opacity-70">No responses yet.</li>}
      </ul>
      {waiting.length > 0 && <p className="mt-2 text-sm opacity-80">Still waiting on: {waiting.map((w) => w.name || w.email).join(", ")}</p>}
    </div>
  );
}

const GROUPME_NAMES = { tbar: "T-BAR Committee", chapter: "Akron/Canton Bobcats" } as const;

/** Lyman and Kateri post announcements to a GroupMe group (T-BAR or chapter). */
export function GroupMePanel({ group }: { group: keyof typeof GROUPME_NAMES }) {
  const name = GROUPME_NAMES[group];
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const msg = text.trim();
    if (!msg) return toast.error("Type a message first.");
    if (!window.confirm(`Post this message to the ${name} GroupMe group now?`)) return;
    setBusy(true);
    try {
      await call({ action: "groupme_post", group, text: msg });
      toast.success(`Posted to the ${name} GroupMe group.`);
      setText("");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const id = `groupme-text-${group}`;
  return (
    <div className={card}>
      <h3 className="text-lg font-bold">Post to {name} GroupMe</h3>
      <p className="text-sm text-emerald-300">Goes to everyone in the {name} GroupMe group right away.</p>
      <Label htmlFor={id} className="mt-3 block">Message</Label>
      <Textarea id={id} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} rows={4} className={inputCls} placeholder={group === "tbar" ? "Reminder: T-BAR committee meets Tuesday at 7 PM on Zoom." : "Reminder: our chapter meets Wednesday at 7 PM on Zoom."} />
      <div className="mt-2 flex items-center justify-between gap-3">
        <span className="text-xs text-emerald-300">{text.length}/1000</span>
        <Button onClick={send} disabled={busy || !text.trim()}>{busy ? "Posting..." : "Post to GroupMe"}</Button>
      </div>
    </div>
  );
}

/* ---------- T-BAR committee headshots (approvers) ---------- */
type HeadshotRow = { id: string; name: string; sent_stage: number; received_at: string | null; approved: boolean; url: string | null };
const STAGE_LABEL = ["Not emailed yet", "First request sent", "Follow-up sent", "Last reminder sent"];

export function HeadshotsPanel() {
  const [rows, setRows] = useState<HeadshotRow[] | null>(null);
  const [sendOn, setSendOn] = useState(false);
  const load = useCallback(async () => {
    const { data } = await supabase.functions.invoke("ebn-headshots", { body: { action: "list" } });
    if (data?.ok) { setRows(data.rows); setSendOn(!!data.sendOn); } else setRows([]);
  }, []);
  useEffect(() => { load(); }, [load]);
  const setApproved = async (id: string, approved: boolean) => {
    const { data } = await supabase.functions.invoke("ebn-headshots", { body: { action: "approve", id, approved } });
    if (!data?.ok) return toast.error("That didn't save. Please try again.");
    toast.success(approved ? "Photo will show on the T-BAR page." : "Photo removed from the T-BAR page.");
    load();
  };
  if (!rows) return <div className={card}><p className="text-sm text-emerald-300">Loading headshots...</p></div>;
  const received = rows.filter((r) => r.received_at);
  const waiting = rows.filter((r) => !r.received_at);
  return (
    <div className={card}>
      <h3 className="text-lg font-bold">Committee headshots</h3>
      <p className="text-sm text-emerald-300">
        {received.length} received, {waiting.length} still waiting. Requests go out Tuesday Nov 17, Dec 1 and Dec 8 at 9 AM.
        {!sendOn && " Emails are not turned on yet."} Photos people email back to you need to be added by hand.
      </p>
      {received.length > 0 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {received.map((r) => (
            <div key={r.id} className="flex items-center gap-3 rounded-xl border border-emerald-800 p-3">
              {r.url && <img src={r.url} alt={r.name} className="h-16 w-16 shrink-0 rounded-full object-cover object-top" />}
              <div className="min-w-0 flex-1">
                <p className="font-bold">{r.name}</p>
                <p className="text-xs text-emerald-300">{r.approved ? "Showing on the T-BAR page" : "Waiting for your OK"}</p>
              </div>
              <Button size="sm" variant={r.approved ? "outline" : "default"} className={r.approved ? "bg-white text-stone-900" : ""} onClick={() => setApproved(r.id, !r.approved)}>
                {r.approved ? "Hide" : "Approve"}
              </Button>
            </div>
          ))}
        </div>
      )}
      {waiting.length > 0 && (
        <details className="mt-4">
          <summary className="cursor-pointer text-sm font-bold">Still waiting ({waiting.length})</summary>
          <ul className="mt-2 grid gap-1 text-sm text-emerald-100 sm:grid-cols-2">
            {waiting.map((r) => <li key={r.id}>{r.name} <span className="text-emerald-400">· {STAGE_LABEL[r.sent_stage] ?? ""}</span></li>)}
          </ul>
        </details>
      )}
    </div>
  );
}

/* ---------- Member requests (approvers only) ---------- */
export function JoinRequestsPanel() {
  const [rows, setRows] = useState<{ user_id: string; email: string; full_name: string | null; created_at: string }[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const load = useCallback(() => {
    call({ action: "join_requests" }).then((r) => setRows(r.rows ?? [])).catch((e) => { toast.error(e.message); setRows([]); });
  }, []);
  useEffect(() => { load(); }, [load]);
  const review = async (user_id: string, decision: "approve" | "decline", who: string) => {
    if (decision === "decline" && !confirm(`Decline ${who}? They will not be able to see the Alumni Bulletin.`)) return;
    setBusy(user_id);
    try {
      await call({ action: "join_review", user_id, decision });
      toast.success(decision === "approve" ? `${who} is approved and was emailed.` : `${who} was declined.`);
      load();
    } catch (e: any) { toast.error(e.message); } finally { setBusy(null); }
  };
  return (
    <div id="join-requests" className={`${card} space-y-3`}>
      <h2 className="text-xl font-bold">Member requests</h2>
      <p className="text-sm opacity-80">The site is members only. Approved people can see every page and send photos and reports for review.</p>
      {rows === null ? <p className="text-sm opacity-70">Loading...</p> : !rows.length ? <p className="text-sm opacity-70">Nobody is waiting right now.</p> : (
        <ul className="space-y-2">
          {rows.map((r) => {
            const who = r.full_name || r.email;
            return (
              <li key={r.user_id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-800 px-3 py-2 text-sm">
                <span><b>{who}</b>{r.full_name && <span className="opacity-70"> · {r.email}</span>}<span className="block text-xs opacity-70">Asked {new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></span>
                <span className="flex gap-2">
                  <Button size="sm" disabled={busy === r.user_id} onClick={() => review(r.user_id, "approve", who)}>Approve</Button>
                  <Button size="sm" variant="outline" className="bg-white text-stone-900" disabled={busy === r.user_id} onClick={() => review(r.user_id, "decline", who)}>Decline</Button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
