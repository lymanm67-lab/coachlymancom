import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { csvText } from "@/lib/csvSafe";
import { dropOff, watchTags, webinarReport } from "@/lib/webinarRules";

const TAG_LABEL: Record<string, string> = { registered: "Registered", attended: "Attended", stayed_to_offer: "Stayed to offer", clicked: "Clicked offer", bought: "Bought" };

export function ReportPanel({ webinar }: { webinar: any }) {
  const { toast } = useToast();
  const [rows, setRows] = useState<any[]>([]);
  const [offerSec, setOfferSec] = useState<number | null>(null);
  const [syncing, setSyncing] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("webinar_registrants")
      .select("id,name,email,session_start,joined_at,watch_seconds,max_position,offer_clicked_at,purchased_at,ab_variant")
      .eq("webinar_id", webinar.id).order("created_at", { ascending: false }).limit(5000);
    setRows(data ?? []);
    const { data: m } = await supabase.from("webinar_moments").select("at_second").eq("webinar_id", webinar.id).eq("kind", "offer").order("at_second").limit(1);
    setOfferSec(m?.[0]?.at_second ?? (webinar.offer_url ? (webinar.offer_at_minute ?? 0) * 60 : null));
  };
  useEffect(() => { void load(); }, [webinar.id]); // eslint-disable-line

  const durSec = webinar.duration_minutes * 60;
  const rep = useMemo(() => webinarReport(rows, offerSec), [rows, offerSec]);
  const curve = useMemo(() => dropOff(rows, durSec, 10).map((v, i) => { const t = Math.round((durSec * i) / 10); return { at: `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`, watching: v }; }), [rows, durSec]); // eslint-disable-line

  const toggleBought = async (r: any) => {
    await supabase.from("webinar_registrants").update({ purchased_at: r.purchased_at ? null : new Date().toISOString() }).eq("id", r.id);
    void load();
  };
  const exportCsv = () => {
    const text = csvText(["Name", "Email", "Session", "Version", "Watched minutes", "Tags"],
      rows.map((r) => [r.name, r.email, r.session_start, r.ab_variant, Math.round(r.watch_seconds / 60), watchTags(r, offerSec).map((t) => TAG_LABEL[t]).join("; ")]));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/csv" })); a.download = `${webinar.slug}-contacts.csv`; a.click();
  };
  const syncTags = async () => {
    if (!rows.length) return;
    if (!window.confirm(`Add or update ${rows.length} people in your email contacts with their webinar tags (for example webinar:${webinar.slug}:attended)?`)) return;
    setSyncing(true);
    const emails = [...new Set(rows.map((r) => r.email))];
    const existing = new Map<string, string[]>();
    for (let i = 0; i < emails.length; i += 200) {
      const { data } = await supabase.from("broadcast_contacts").select("email,tags").in("email", emails.slice(i, i + 200));
      (data ?? []).forEach((c) => existing.set(c.email, c.tags ?? []));
    }
    const prefix = `webinar:${webinar.slug}:`;
    const upserts = rows.map((r) => {
      const keep = (existing.get(r.email) ?? []).filter((t) => !t.startsWith(prefix));
      return { email: r.email, name: r.name, source: existing.has(r.email) ? undefined : "webinaros", tags: [...new Set([...keep, "webinaros", ...watchTags(r, offerSec).map((t) => prefix + t)])] };
    });
    let failed = 0;
    for (let i = 0; i < upserts.length; i += 200) {
      const { error } = await supabase.from("broadcast_contacts").upsert(upserts.slice(i, i + 200).map((u) => Object.fromEntries(Object.entries(u).filter(([, v]) => v !== undefined))) as any, { onConflict: "email" });
      if (error) failed++;
    }
    setSyncing(false);
    toast(failed ? { title: "Some contacts were not updated", variant: "destructive" } : { title: `Tagged ${upserts.length} contacts` });
  };

  const Stat = ({ label, value }: { label: string; value: string | number }) => (
    <div className="rounded-lg border p-3"><p className="text-xs text-muted-foreground">{label}</p><p className="text-2xl font-bold tabular-nums">{value}</p></div>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4">
        <Stat label="Registered" value={rep.registered} />
        <Stat label="Showed up" value={`${rep.attended} (${rep.showUpRate.toFixed(1)}%)`} />
        <Stat label="Average watch" value={`${rep.avgWatchMinutes.toFixed(1)} min`} />
        <Stat label="Stayed to offer" value={offerSec == null ? "No offer" : rep.stayedToOffer} />
        <Stat label="Offer clicks" value={rep.clicked} />
        <Stat label="Sales" value={rep.bought} />
        {rep.variants.map((v) => <Stat key={v.variant} label={`Version ${v.variant} show-up`} value={`${v.showUpRate.toFixed(1)}% of ${v.registered}`} />)}
      </div>
      <div className="rounded-lg border p-4">
        <p className="font-semibold mb-2">Still watching (percent of attendees)</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={curve}><CartesianGrid strokeDasharray="3 3" className="stroke-border" /><XAxis dataKey="at" fontSize={12} /><YAxis domain={[0, 100]} fontSize={12} unit="%" />
              <Tooltip /><Bar dataKey="watching" className="fill-primary" fill="hsl(var(--primary))" /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={exportCsv} disabled={!rows.length}>Download contacts with tags</Button>
        <Button onClick={syncTags} disabled={!rows.length || syncing}>{syncing ? "Tagging..." : "Send tags to email contacts"}</Button>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left"><tr><th className="p-2">Name</th><th className="p-2">Session</th><th className="p-2">Watched</th><th className="p-2">Tags</th><th className="p-2">Bought</th></tr></thead>
          <tbody>
            {rows.slice(0, 300).map((r) => (
              <tr key={r.id} className="border-t">
                <td className="p-2"><p className="font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.email}</p></td>
                <td className="p-2">{new Date(r.session_start).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</td>
                <td className="p-2 tabular-nums">{Math.round(r.watch_seconds / 60)} min</td>
                <td className="p-2">{watchTags(r, offerSec).slice(1).map((t) => TAG_LABEL[t]).join(", ") || "Registered"}</td>
                <td className="p-2"><input type="checkbox" checked={!!r.purchased_at} onChange={() => toggleBought(r)} aria-label={`Mark ${r.name} bought`} /></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={5} className="p-4 text-muted-foreground">No registrations yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
