import { agendaSlug } from "@/pages/ebn/EBNAgendas";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { csvText } from "@/lib/csvSafe";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEbnMedia } from "@/components/ebn/EBNShell";
import { ExternalLink, Sparkles, Trash2 } from "lucide-react";
import { ApprovalQueue, MembersAdmin } from "@/components/ebn/EBNMemberPanels";
import { EBN_HOSTS } from "@/lib/ebnCalendar";

type Table = "ebn_agendas" | "ebn_events" | "ebn_albums" | "ebn_tbar_updates";

// Agenda items are edited as lines: "7:00 PM | Title | Details"
const itemsToText = (items: any[]) => (items || []).map((i) => [i.time, i.title, i.body].filter((v, n) => v || n < 2).join(" | ")).join("\n");
const textToItems = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
  const [time = "", title = "", ...rest] = l.split("|").map((s) => s.trim());
  return { time, title, body: rest.join(" | ") };
});

// Every new chapter agenda opens with the "What's Going On" segment.
const STANDARD_OPENING = [
  "7:00 PM | Call to Order and Welcome",
  "7:03 PM | What's Going On | Officer and committee reports",
  "7:03 PM | President's Report",
  "7:07 PM | Vice President's Report",
  "7:10 PM | Secretary's Report",
  "7:13 PM | Committees' Report | DAD's Program: Tracy Carter; Membership Drive: Ebony Porter; Community Engagement: Kateri Hargrove-Montgomery",
].join("\n");

async function resizeImage(file: File, max = 1800): Promise<Blob> {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.85));
}

async function upload(file: File, folder: string) {
  const blob = await resizeImage(file);
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await supabase.storage.from("ebn-media").upload(path, blob, { contentType: "image/jpeg" });
  if (error) throw error;
  return path;
}

function useRows(table: Table, order: string) {
  const [rows, setRows] = useState<any[]>([]);
  const load = () => supabase.from(table).select("*").order(order, { ascending: false }).then(({ data }) => setRows(data ?? []));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { rows, load };
}

/** Volunteer sign-ups for the three annual service events. */
function VolunteersAdmin() {
  const [rows, setRows] = useState<any[]>([]);
  const load = () => supabase.from("ebn_volunteer_signups").select("*").order("created_at", { ascending: false }).then(({ data }) => setRows(data ?? []));
  useEffect(() => { load(); }, []);
  const del = async (id: string) => {
    if (!confirm("Delete this sign-up?")) return;
    const { error } = await supabase.from("ebn_volunteer_signups").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); load();
  };
  const csv = () => {
    const head = ["Event", "Name", "Email", "Mobile", "Text reminders", "Guests", "Hub member", "Notes", "Signed up"];
    const body = rows.map((r) => [r.event_title, r.name, r.email, r.phone, r.text_reminders ? "yes" : "no", r.guests, r.member_level, r.committee, r.notes, new Date(r.created_at).toLocaleString()]);
    const blob = new Blob([csvText(head, body)], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "bobcat-hub-volunteers.csv"; a.click();
    URL.revokeObjectURL(a.href);
  };
  const byEvent: Record<string, number> = {};
  rows.forEach((r) => { byEvent[r.event_title] = (byEvent[r.event_title] ?? 0) + 1; });
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={csv} variant="outline" disabled={!rows.length}>Download CSV</Button>
        <span className="text-sm text-muted-foreground">{rows.length} sign-up{rows.length === 1 ? "" : "s"}</span>
        {Object.entries(byEvent).map(([k, v]) => <span key={k} className="rounded-full bg-muted px-3 py-1 text-xs">{k}: {v}</span>)}
      </div>
      <div className="overflow-x-auto rounded-md border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr>{["Event", "Name", "Email", "Mobile", "Texts", "Guests", "Member", "Committee", "Notes", "When", ""].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t">
                <td className="px-3 py-2">{r.event_title}</td>
                <td className="px-3 py-2 font-medium">{r.name}</td>
                <td className="px-3 py-2">{r.email}</td>
                <td className="px-3 py-2">{r.phone ?? "-"}</td>
                <td className="px-3 py-2">{r.text_reminders ? "yes" : "no"}</td>
                <td className="px-3 py-2">{r.guests}</td>
                <td className="px-3 py-2">{r.member_level ?? "-"}</td>
                <td className="px-3 py-2">{r.committee ?? "-"}</td>
                <td className="max-w-xs px-3 py-2 text-muted-foreground">{r.notes ?? "-"}</td>
                <td className="whitespace-nowrap px-3 py-2 text-muted-foreground">{new Date(r.created_at).toLocaleString()}</td>
                <td className="px-3 py-2"><Button size="icon" variant="ghost" onClick={() => del(r.id)}><Trash2 className="h-4 w-4" /></Button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={11} className="px-3 py-6 text-center text-muted-foreground">No sign-ups yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Volunteer sign-ups come from the hub's Lend a Hand page. Text reminders follow the same opt-in rules as member contacts.</p>
    </div>
  );
}

function Editor({ table, fields, blank, rows, load, toRow, fromRow, label, view }: {
  table: Table; fields: (f: any, set: (k: string, v: any) => void) => React.ReactNode; blank: any; rows: any[]; load: () => void;
  toRow?: (f: any) => any; fromRow?: (r: any) => any; label: (r: any) => string; view?: (r: any) => string;
}) {
  const [f, setF] = useState<any>(blank);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const save = async () => {
    const { id, ...rest } = toRow ? toRow(f) : f;
    const { error } = id ? await supabase.from(table).update(rest).eq("id", id) : await supabase.from(table).insert(rest);
    if (error) return toast.error(error.message);
    toast.success("Saved"); setF(blank); load();
  };
  const del = async (id: string) => {
    if (!confirm("Delete this item?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return toast.error(error.message);
    if (f.id === id) setF(blank);
    load();
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3 rounded-xl border p-4">
        <h3 className="font-bold">{f.id ? "Edit" : "New"}</h3>
        {fields(f, set)}
        <label className="flex items-center gap-2 text-sm"><Switch checked={!!f.published} onCheckedChange={(v) => set("published", v)} />Show on the hub</label>
        <div className="flex gap-2"><Button onClick={save}>Save</Button>{f.id && <Button variant="outline" onClick={() => setF(blank)}>Cancel</Button>}</div>
      </div>
      <div className="space-y-2">
        {rows.length === 0 && <p className="text-sm text-muted-foreground">Nothing yet.</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex items-center gap-2 rounded-lg border p-2 text-sm">
            <button className="flex-1 text-left" onClick={() => setF(fromRow ? fromRow(r) : r)}>
              <span className="font-semibold">{label(r)}</span>{!r.published && <span className="ml-2 text-xs text-muted-foreground">(hidden)</span>}
            </button>
            {view && r.published && <a href={view(r)} target="_blank" rel="noreferrer" aria-label="View"><ExternalLink className="h-4 w-4" /></a>}
            <button aria-label="Delete" onClick={() => del(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

const F = ({ label, children }: { label: string; children: React.ReactNode }) => <div><Label>{label}</Label><div className="mt-1">{children}</div></div>;
const local = (iso?: string) => (iso ? new Date(new Date(iso).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "");

async function blobToDataUrl(b: Blob): Promise<string> {
  return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });
}

/** Reads an affiliate flyer or pasted Facebook post with AI and fills the event form as a hidden draft. */
function FlyerImport({ set }: { set: (k: string, v: any) => void }) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (!file && !text.trim()) return toast.error("Add a flyer image or paste the post text.");
    setBusy(true);
    try {
      const blob = file ? await resizeImage(file, 1600) : null;
      const [ai, cover] = await Promise.all([
        supabase.functions.invoke("ebn-flyer-import", { body: { image: blob ? await blobToDataUrl(blob) : null, text } }),
        blob ? (async () => { const path = `events/${crypto.randomUUID()}.jpg`; const { error } = await supabase.storage.from("ebn-media").upload(path, blob, { contentType: "image/jpeg" }); if (error) throw error; return path; })() : Promise.resolve(null),
      ]);
      const err = (ai.data as any)?.error ?? (ai.error ? await (ai.error as any).context?.json?.().then((j: any) => j?.error).catch(() => null) ?? ai.error.message : null);
      if (err) throw new Error(err);
      const e = (ai.data as any).event;
      set("title", e.title); set("starts_at", local(e.starts_at || undefined)); set("ends_at", local(e.ends_at || undefined));
      set("location", e.location); set("online_url", e.online_url); set("description", e.description); set("host", e.host);
      if (cover) set("cover_path", cover);
      set("published", false);
      toast.success(e.missing?.length ? `Filled in. Please add the ${e.missing.join(" and ")}; the flyer didn't show it.` : "Filled in from the flyer. Check the details, then Save.");
      setOpen(false); setFile(null); setText("");
    } catch (e: any) { toast.error(e.message || "Couldn't read the flyer"); }
    setBusy(false);
  };
  if (!open) return <Button type="button" variant="outline" className="w-full" onClick={() => setOpen(true)}><Sparkles className="mr-2 h-4 w-4" />Import from flyer or Facebook post</Button>;
  return (
    <div className="space-y-2 rounded-lg border border-dashed p-3">
      <p className="text-sm font-semibold">Import from flyer or Facebook post</p>
      <F label="Flyer or screenshot"><Input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></F>
      <F label="Or paste the post text"><Textarea rows={4} value={text} disabled={busy} onChange={(e) => setText(e.target.value)} placeholder="Paste the Facebook post here..." /></F>
      <p className="text-xs text-muted-foreground">AI reads it and fills the form below as a hidden draft. Nothing shows on the hub until you turn it on and save. Uses one AI call (same flyer again is free).</p>
      <div className="flex gap-2"><Button type="button" onClick={run} disabled={busy}>{busy ? "Reading..." : "Read flyer"}</Button><Button type="button" variant="ghost" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button></div>
    </div>
  );
}

function Photos({ albums }: { albums: any[] }) {
  const [albumId, setAlbumId] = useState("");
  const [photos, setPhotos] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const load = () => albumId && supabase.from("ebn_photos").select("*").eq("album_id", albumId).order("sort").order("created_at").then(({ data }) => setPhotos(data ?? []));
  useEffect(() => { load(); }, [albumId]); // eslint-disable-line react-hooks/exhaustive-deps
  const media = useEbnMedia(photos.map((p) => p.path));
  const add = async (files: FileList | null) => {
    if (!files?.length || !albumId) return;
    setBusy(true);
    try {
      for (const [i, file] of Array.from(files).entries()) {
        const path = await upload(file, `albums/${albumId}`);
        await supabase.from("ebn_photos").insert({ album_id: albumId, path, sort: photos.length + i });
      }
      toast.success(`${files.length} photo(s) added`);
    } catch (e: any) { toast.error(e.message); }
    setBusy(false); load();
  };
  return (
    <div className="mt-8 rounded-xl border p-4">
      <h3 className="font-bold">Photos in an album</h3>
      <select className="mt-2 w-full rounded-md border bg-background p-2" value={albumId} onChange={(e) => setAlbumId(e.target.value)}>
        <option value="">Choose an album...</option>
        {albums.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
      </select>
      {albumId && <>
        <Input className="mt-3" type="file" accept="image/*" multiple disabled={busy} onChange={(e) => add(e.target.files)} />
        {busy && <p className="mt-2 text-sm">Uploading...</p>}
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {photos.map((p) => (
            <div key={p.id} className="space-y-1">
              {media[p.path] && <img src={media[p.path]} alt="" className="aspect-square w-full rounded object-cover" />}
              <Input defaultValue={p.caption ?? ""} placeholder="Caption" onBlur={(e) => supabase.from("ebn_photos").update({ caption: e.target.value }).eq("id", p.id)} />
              <div className="flex justify-between text-xs">
                <button className="underline" onClick={async () => { await supabase.from("ebn_albums").update({ cover_path: p.path }).eq("id", albumId); toast.success("Cover set"); }}>Make cover</button>
                <button className="text-destructive" onClick={async () => { await supabase.from("ebn_photos").delete().eq("id", p.id); await supabase.storage.from("ebn-media").remove([p.path]); load(); }}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </>}
    </div>
  );
}

export default function EBNContent() {
  const agendas = useRows("ebn_agendas", "meeting_date");
  const events = useRows("ebn_events", "starts_at");
  const albums = useRows("ebn_albums", "created_at");
  const tbar = useRows("ebn_tbar_updates", "posted_at");

  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">Alumni Bulletin Content</h1>
        <a className="text-sm underline" href="/ebn" target="_blank" rel="noreferrer">Open the hub</a>
      </div>
      <Tabs defaultValue={new URLSearchParams(window.location.search).get("tab") || "agendas"} className="mt-4">
        <TabsList className="flex-wrap h-auto"><TabsTrigger value="approvals">Approvals</TabsTrigger><TabsTrigger value="members">Members & Invites</TabsTrigger><TabsTrigger value="volunteers">Volunteers</TabsTrigger><TabsTrigger value="agendas">Agendas</TabsTrigger><TabsTrigger value="events">Events</TabsTrigger><TabsTrigger value="photos">Photos</TabsTrigger><TabsTrigger value="tbar">T-BAR updates</TabsTrigger></TabsList>

        <TabsContent value="approvals"><ApprovalQueue light /></TabsContent>
        <TabsContent value="members"><MembersAdmin light /></TabsContent>
        <TabsContent value="volunteers"><VolunteersAdmin /></TabsContent>

        <TabsContent value="agendas">
          <Editor table="ebn_agendas" {...agendas} label={(r) => `${r.meeting_date} · ${r.title}`} view={(r) => `/ebn/agendas/${agendaSlug(r)}`}
            blank={{ title: "Akron/Canton EBN Monthly Meeting", meeting_date: "", start_time: "7:00 PM", end_time: "8:00 PM", theme: "", zoom_url: "", itemsText: STANDARD_OPENING, notes: "", recording_url: "", recording_title: "", published: false }}
            fromRow={(r) => ({ ...r, itemsText: itemsToText(r.items) })}
            toRow={({ itemsText, created_at, updated_at, ...r }) => ({ ...r, items: textToItems(itemsText || ""), updated_at: new Date().toISOString() })}
            fields={(f, set) => <>
              <F label="Title"><Input value={f.title} onChange={(e) => set("title", e.target.value)} /></F>
              <div className="grid grid-cols-3 gap-2">
                <F label="Date"><Input type="date" value={f.meeting_date} onChange={(e) => set("meeting_date", e.target.value)} /></F>
                <F label="Start"><Input value={f.start_time} onChange={(e) => set("start_time", e.target.value)} /></F>
                <F label="End"><Input value={f.end_time} onChange={(e) => set("end_time", e.target.value)} /></F>
              </div>
              <F label="Theme"><Input value={f.theme ?? ""} onChange={(e) => set("theme", e.target.value)} /></F>
              <F label="Zoom link (blank uses the standard meeting link)"><Input value={f.zoom_url ?? ""} onChange={(e) => set("zoom_url", e.target.value)} /></F>
              <F label="Recording link (YouTube, Zoom on-demand, or an .mp4)"><Input value={f.recording_url ?? ""} onChange={(e) => set("recording_url", e.target.value)} placeholder="https://youtu.be/..." /></F>
              <F label="Recording title (blank uses the agenda title)"><Input value={f.recording_title ?? ""} onChange={(e) => set("recording_title", e.target.value)} /></F>
              <F label="Agenda items, one per line: time | title | details"><Textarea rows={10} value={f.itemsText} onChange={(e) => set("itemsText", e.target.value)} placeholder="7:00 PM | Call to Order | Welcome everyone" /></F>
              <F label="Notes"><Textarea value={f.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></F>
              <p className="text-xs text-muted-foreground">Bobcat Network and Joinit dues links are added to every agenda automatically.</p>
            </>} />
        </TabsContent>

        <TabsContent value="events">
          <Editor table="ebn_events" {...events} label={(r) => `${new Date(r.starts_at).toLocaleDateString()} · ${r.title}`} view={(r) => `/ebn/events/${r.id}`}
            blank={{ title: "", starts_at: "", ends_at: "", location: "", online_url: "", description: "", cover_path: null, album_id: null, published: false, host: "akron_canton" }}
            fromRow={({ created_at, ...r }) => ({ ...r, starts_at: local(r.starts_at), ends_at: local(r.ends_at) })}
            toRow={(r) => ({ ...r, starts_at: r.starts_at ? new Date(r.starts_at).toISOString() : null, ends_at: r.ends_at ? new Date(r.ends_at).toISOString() : null, album_id: r.album_id || null })}
            fields={(f, set) => <>
              {!f.id && <FlyerImport set={set} />}
              <F label="Title"><Input value={f.title} onChange={(e) => set("title", e.target.value)} /></F>
              <div className="grid grid-cols-2 gap-2">
                <F label="Starts"><Input type="datetime-local" value={f.starts_at} onChange={(e) => set("starts_at", e.target.value)} /></F>
                <F label="Ends"><Input type="datetime-local" value={f.ends_at ?? ""} onChange={(e) => set("ends_at", e.target.value)} /></F>
              </div>
              <F label="Who's hosting">
                <select className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={f.host ?? "akron_canton"} onChange={(e) => set("host", e.target.value)}>
                  {EBN_HOSTS.map((h) => <option key={h.id} value={h.id}>{h.label}</option>)}
                </select>
              </F>
              <F label="Location"><Input value={f.location ?? ""} onChange={(e) => set("location", e.target.value)} /></F>
              <F label="Online link"><Input value={f.online_url ?? ""} onChange={(e) => set("online_url", e.target.value)} /></F>
              <F label="Description"><Textarea rows={5} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></F>
              <F label={f.cover_path ? "Cover photo (uploaded, choose to replace)" : "Cover photo"}>
                <Input type="file" accept="image/*" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { set("cover_path", await upload(file, "events")); toast.success("Cover uploaded"); } catch (err: any) { toast.error(err.message); } }} />
              </F>
              <F label="Photo album">
                <select className="w-full rounded-md border bg-background p-2" value={f.album_id ?? ""} onChange={(e) => set("album_id", e.target.value)}>
                  <option value="">None</option>{albums.rows.map((a) => <option key={a.id} value={a.id}>{a.title}</option>)}
                </select>
              </F>
            </>} />
        </TabsContent>

        <TabsContent value="photos">
          <Editor table="ebn_albums" {...albums} label={(r) => r.title} view={(r) => `/ebn/photos/${r.id}`}
            blank={{ title: "", description: "", event_date: "", published: true }}
            toRow={({ created_at, ...r }) => ({ ...r, event_date: r.event_date || null })}
            fields={(f, set) => <>
              <F label="Album title (include T-BAR to show it on the T-BAR page)"><Input value={f.title} onChange={(e) => set("title", e.target.value)} /></F>
              <F label="Date"><Input type="date" value={f.event_date ?? ""} onChange={(e) => set("event_date", e.target.value)} /></F>
              <F label="Description"><Textarea value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></F>
            </>} />
          <Photos albums={albums.rows} />
        </TabsContent>

        <TabsContent value="tbar">
          <Editor table="ebn_tbar_updates" {...tbar} label={(r) => `${new Date(r.posted_at).toLocaleDateString()} · ${r.title}`} view={() => "/ebn/tbar"}
            blank={{ title: "", body: "", published: true }}
            fields={(f, set) => <>
              <F label="Title"><Input value={f.title} onChange={(e) => set("title", e.target.value)} /></F>
              <F label="Update"><Textarea rows={6} value={f.body ?? ""} onChange={(e) => set("body", e.target.value)} /></F>
            </>} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
