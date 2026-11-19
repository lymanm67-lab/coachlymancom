import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { csvText } from "@/lib/csvSafe";
import { useToast } from "@/hooks/use-toast";

type Row = { id: string; webinar_slug: string; first_name: string; email: string; created_at: string; notified_at: string | null; invited_at: string | null; invite_variant: string | null };

/** Admin list of waitlist sign-ups from the promo landing pages, newest first. */
export function WaitlistPanel({ webinars }: { webinars: { slug: string; title: string; published?: boolean }[] }) {
  const { toast } = useToast();
  const [sending, setSending] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [filter, setFilter] = useState("");
  const load = () => supabase.from("webinar_waitlist").select("*").order("created_at", { ascending: false }).limit(1000)
    .then(({ data }) => setRows((data as Row[]) ?? []));
  useEffect(() => { void load(); }, []);
  const title = (s: string) => webinars.find((w) => w.slug === s)?.title ?? s;
  const shown = filter ? rows.filter((r) => r.webinar_slug === filter) : rows;
  const slugs = Array.from(new Set(rows.map((r) => r.webinar_slug)));

  const waiting = filter ? rows.filter((r) => r.webinar_slug === filter && !r.invited_at).length : 0;
  const published = !!webinars.find((w) => w.slug === filter)?.published;
  const notify = async () => {
    if (!confirm(`Email ${waiting} ${waiting === 1 ? "person" : "people"} on this waitlist that seats are open? Each person gets this email only once.`)) return;
    setSending(true);
    const { data, error } = await supabase.functions.invoke("webinar-waitlist", { body: { action: "notify", slug: filter } });
    setSending(false);
    if (error || data?.error) return toast({ title: "Not sent", description: data?.error ?? error?.message, variant: "destructive" });
    toast({ title: `Sent to ${data.sent}`, description: data.failed ? `${data.failed} could not be sent; try again later.` : undefined });
    void load();
  };

  const download = () => {
    const csv = csvText(["Webinar", "First name", "Email", "Joined"], shown.map((r) => [title(r.webinar_slug), r.first_name, r.email, new Date(r.created_at).toLocaleString()]));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "webinar-waitlist.csv"; a.click();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label="Filter by webinar" className="rounded-md border bg-background px-3 py-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All webinars ({rows.length})</option>
          {slugs.map((s) => <option key={s} value={s}>{title(s)} ({rows.filter((r) => r.webinar_slug === s).length})</option>)}
        </select>
        <Button size="sm" variant="outline" onClick={download} disabled={!shown.length}>Download CSV</Button>
        {filter && (published
          ? <Button size="sm" onClick={notify} disabled={sending || !waiting}>{sending ? "Sending..." : waiting ? `Email ${waiting} that seats are open` : "Everyone here was emailed"}</Button>
          : <span className="text-xs text-muted-foreground">Publish this webinar to email its waitlist that seats are open.</span>)}
      </div>
      {!shown.length ? <p className="text-sm text-muted-foreground">No waitlist sign-ups yet.</p> : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-muted-foreground"><th className="py-1 pr-3">Joined</th><th className="pr-3">Name</th><th className="pr-3">Email</th><th className="pr-3">Webinar</th><th>Seats email</th></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.id} className="border-t"><td className="py-1 pr-3 whitespace-nowrap">{new Date(r.created_at).toLocaleString()}</td>
                <td className="pr-3">{r.first_name}</td><td className="pr-3">{r.email}</td><td className="pr-3">{title(r.webinar_slug)}</td><td>{r.invited_at ? `Sent (${r.invite_variant})` : "Not yet"}</td></tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
