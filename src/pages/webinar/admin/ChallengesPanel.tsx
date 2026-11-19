import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

/** Multi-day challenges: a hub page that lists webinars as Day 1, Day 2, Day 3. */
export function ChallengesPanel({ webinars, onChange }: { webinars: any[]; onChange: () => void }) {
  const { toast } = useToast();
  const [list, setList] = useState<any[]>([]);
  const [f, setF] = useState({ id: "", title: "", slug: "", description: "", published: false });
  const load = async () => { const { data } = await supabase.from("webinar_challenges").select("*").order("created_at", { ascending: false }); setList(data ?? []); };
  useEffect(() => { void load(); }, []);

  const save = async () => {
    const slug = (f.slug || f.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!f.title || !slug) return toast({ title: "Add a title", variant: "destructive" });
    const row = { title: f.title, slug, description: f.description || null, published: f.published };
    const { error } = f.id ? await supabase.from("webinar_challenges").update(row).eq("id", f.id) : await supabase.from("webinar_challenges").insert(row);
    if (error) return toast({ title: "Not saved", description: error.message, variant: "destructive" });
    setF({ id: "", title: "", slug: "", description: "", published: false }); void load(); onChange();
  };

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_320px]">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Pick a challenge and day number inside each webinar's settings to add it here.</p>
        {list.map((c) => {
          const days = webinars.filter((w) => w.challenge_id === c.id).sort((a, b) => (a.challenge_day ?? 99) - (b.challenge_day ?? 99));
          return (
            <div key={c.id} className="rounded-lg border p-3 text-sm space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{c.title} {!c.published && <span className="text-xs text-muted-foreground">(draft)</span>}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" asChild><a href={`/webinar/challenge/${c.slug}`} target="_blank" rel="noreferrer">Open page</a></Button>
                  <Button size="sm" onClick={() => setF({ id: c.id, title: c.title, slug: c.slug, description: c.description ?? "", published: c.published })}>Edit</Button>
                </div>
              </div>
              {days.map((w) => <p key={w.id} className="text-muted-foreground">Day {w.challenge_day ?? "?"}: {w.title}{!w.published ? " (draft)" : ""}</p>)}
              {!days.length && <p className="text-muted-foreground">No days yet.</p>}
            </div>
          );
        })}
        {!list.length && <p className="text-sm text-muted-foreground">No challenges yet.</p>}
      </div>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="font-semibold">{f.id ? "Edit challenge" : "New challenge"}</p>
        <Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Title, e.g. 5 Day Clarity Challenge" />
        <Input value={f.slug} onChange={(e) => setF({ ...f, slug: e.target.value })} placeholder="Web address name (auto)" />
        <Textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="What people will get" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.published} onChange={(e) => setF({ ...f, published: e.target.checked })} /> Published</label>
        <Button className="w-full" onClick={save}>Save challenge</Button>
      </div>
    </div>
  );
}
