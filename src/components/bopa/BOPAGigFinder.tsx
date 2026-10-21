import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Check, ExternalLink } from "lucide-react";

type Gig = {
  name: string; platform_type: string; organizer?: string | null; event_date?: string | null;
  deadline?: string | null; location?: string | null; url?: string | null; audience?: string | null; why_fit?: string | null;
};

interface Props { open: boolean; onClose: () => void; userId: string; onAdded: () => void; }

export function BOPAGigFinder({ open, onClose, userId, onAdded }: Props) {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [location, setLocation] = useState("");
  const [kind, setKind] = useState("any");
  const [loading, setLoading] = useState(false);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [added, setAdded] = useState<Set<number>>(new Set());
  const [searched, setSearched] = useState(false);

  const search = async () => {
    if (!topic.trim()) return;
    setLoading(true); setGigs([]); setAdded(new Set());
    const { data, error } = await supabase.functions.invoke("bopa-find-gigs", { body: { topic, location, kind } });
    setLoading(false); setSearched(true);
    const msg = error?.message || data?.error;
    if (msg) { toast({ title: "Search did not work", description: msg, variant: "destructive" }); return; }
    setGigs(data?.gigs ?? []);
  };

  const add = async (g: Gig, i: number) => {
    const notes = [
      g.organizer && `Organizer: ${g.organizer}`,
      g.event_date && `Event date: ${g.event_date}`,
      g.deadline && `Submission deadline: ${g.deadline}`,
      g.why_fit && `Why it fits: ${g.why_fit}`,
      "Found with Find Speaking Gigs",
    ].filter(Boolean).join("\n");
    const { error } = await supabase.from("bopa_opportunities").insert([{
      user_id: userId, name: g.name.slice(0, 200), platform_type: g.platform_type || "conference",
      niche: topic.slice(0, 200), audience_description: g.audience ?? null, website: g.url ?? null,
      location: g.location ?? null, stage: "to_research", notes,
    } as any]);
    if (error) { toast({ title: "Could not add it", description: error.message, variant: "destructive" }); return; }
    setAdded((s) => new Set(s).add(i)); onAdded();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Find Speaking Gigs</DialogTitle></DialogHeader>
        <div className="grid gap-2 md:grid-cols-[2fr_1fr_1fr_auto]">
          <Input placeholder="Topic, e.g. faith and leadership" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyDown={(e) => e.key === "Enter" && search()} />
          <Input placeholder="Area, e.g. Ohio" value={location} onChange={(e) => setLocation(e.target.value)} />
          <Select value={kind} onValueChange={setKind}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="any">All types</SelectItem>
              <SelectItem value="open call for proposals or call for presenters">Call for Proposals / Presenters</SelectItem>
              <SelectItem value="keynote speaker opportunity">Keynote Speakers</SelectItem>
              <SelectItem value="breakout or workshop session speaker">Breakout Sessions</SelectItem>
              <SelectItem value="fraternity and sorority national association conference or convention, including NPHC and Black Greek-letter organizations">Fraternity and Sorority</SelectItem>
              <SelectItem value="HR, SHRM and workplace culture conference">HR Conferences</SelectItem>
              <SelectItem value="quality, Six Sigma and process improvement conference">Quality and Six Sigma</SelectItem>
              <SelectItem value="self help, personal development, life coaching and business coaching conference">Self Help and Coaching</SelectItem>
              <SelectItem value="conference call for speakers">Conferences</SelectItem>
              <SelectItem value="association meeting">Associations</SelectItem>
              <SelectItem value="church leadership, church operations or ministry conference">Church Leadership</SelectItem>
              <SelectItem value="podcast seeking guests">Podcasts</SelectItem>
              <SelectItem value="church or ministry event">Ministry</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={search} disabled={loading || !topic.trim()}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
          </Button>
        </div>
        {loading && <p className="text-sm text-muted-foreground">Searching the web for open speaking spots. This takes about 20 seconds.</p>}
        {!loading && searched && gigs.length === 0 && <p className="text-sm text-muted-foreground">No open spots found. Try a broader topic or area.</p>}
        <div className="space-y-2">
          {gigs.map((g, i) => (
            <div key={i} className="rounded-md border border-border p-3 flex gap-3 justify-between">
              <div className="space-y-1 text-sm min-w-0">
                <div className="font-semibold">{g.name}</div>
                <div className="text-muted-foreground">
                  {[g.platform_type, g.location, g.event_date && `Event ${g.event_date}`].filter(Boolean).join(" · ")}
                </div>
                {g.deadline && <div className="text-primary">Deadline: {g.deadline}</div>}
                {g.why_fit && <div className="text-muted-foreground">{g.why_fit}</div>}
                {g.url && <a href={g.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary underline">Open listing <ExternalLink className="w-3 h-3" /></a>}
              </div>
              <Button size="sm" variant={added.has(i) ? "secondary" : "default"} disabled={added.has(i)} onClick={() => add(g, i)}>
                {added.has(i) ? <><Check className="w-4 h-4 mr-1" />Added</> : <><Plus className="w-4 h-4 mr-1" />Add</>}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
