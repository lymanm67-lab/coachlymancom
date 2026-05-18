import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Plus, Trash2, Save } from "lucide-react";
import { toast } from "sonner";

const PROOF_TYPES = ["testimonial", "case_study", "credential", "media_mention", "podcast_appearance", "speaking", "result_stat", "book", "award", "screenshot"];
const LANES = ["coaching", "compliance", "sacred_greeks", "shared"];

type Profile = {
  id: string;
  bio_short: string | null;
  bio_coaching: string | null;
  bio_compliance: string | null;
  bio_sacred_greeks: string | null;
  bio_long: string | null;
  years_experience: number | null;
  people_trained: number | null;
};

type Proof = {
  id: string;
  proof_type: string;
  title: string;
  body: string | null;
  asset_url: string | null;
  external_url: string | null;
  lanes: string[];
  tags: string[] | null;
  is_active: boolean;
};

export default function TrustProofTab() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileDirty, setProfileDirty] = useState(false);
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterLane, setFilterLane] = useState("all");
  const [draft, setDraft] = useState({ proof_type: "testimonial", title: "", body: "", external_url: "", lanes: "shared" });

  const load = async () => {
    setLoading(true);
    const [{ data: prof }, { data: pv }] = await Promise.all([
      supabase.from("trust_profile").select("*").limit(1).maybeSingle(),
      supabase.from("proof_vault").select("*").order("created_at", { ascending: false }),
    ]);
    setProfile((prof as Profile) ?? null);
    setProofs((pv as Proof[]) ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const saveProfile = async () => {
    if (!profile) return;
    const { id, ...patch } = profile;
    const { error } = await supabase.from("trust_profile").update(patch).eq("id", id);
    if (error) toast.error(error.message); else { toast.success("Profile saved"); setProfileDirty(false); }
  };

  const addProof = async () => {
    if (!draft.title.trim()) return toast.error("Title required");
    const { error } = await supabase.from("proof_vault").insert({
      proof_type: draft.proof_type,
      title: draft.title.trim(),
      body: draft.body || null,
      external_url: draft.external_url || null,
      lanes: [draft.lanes],
    });
    if (error) return toast.error(error.message);
    setDraft({ proof_type: "testimonial", title: "", body: "", external_url: "", lanes: "shared" });
    load();
  };

  const removeProof = async (id: string) => {
    if (!confirm("Delete this proof item?")) return;
    const { error } = await supabase.from("proof_vault").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  const filteredProofs = proofs.filter(p => filterLane === "all" || p.lanes?.includes(filterLane));

  if (loading) return <div className="py-10 grid place-items-center"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;

  return (
    <div className="space-y-6">
      {/* Trust Profile */}
      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold">Dr. Lyman Trust Profile</h3>
          {profileDirty && <Button size="sm" onClick={saveProfile} className="gap-1"><Save className="w-3 h-3" /> Save</Button>}
        </div>
        {profile && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-muted-foreground">Short bio (universal)</label>
              <Textarea value={profile.bio_short ?? ""} onChange={(e) => { setProfile({ ...profile, bio_short: e.target.value }); setProfileDirty(true); }} className="h-20 text-xs" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Coaching pages bio</label>
              <Textarea value={profile.bio_coaching ?? ""} onChange={(e) => { setProfile({ ...profile, bio_coaching: e.target.value }); setProfileDirty(true); }} className="h-20 text-xs" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Compliance pages bio</label>
              <Textarea value={profile.bio_compliance ?? ""} onChange={(e) => { setProfile({ ...profile, bio_compliance: e.target.value }); setProfileDirty(true); }} className="h-20 text-xs" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Sacred Greeks pages bio</label>
              <Textarea value={profile.bio_sacred_greeks ?? ""} onChange={(e) => { setProfile({ ...profile, bio_sacred_greeks: e.target.value }); setProfileDirty(true); }} className="h-20 text-xs" />
            </div>
            <div className="md:col-span-2">
              <label className="text-[11px] text-muted-foreground">Long bio (about page / schema)</label>
              <Textarea value={profile.bio_long ?? ""} onChange={(e) => { setProfile({ ...profile, bio_long: e.target.value }); setProfileDirty(true); }} className="h-24 text-xs" />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">Years experience</label>
              <Input type="number" value={profile.years_experience ?? ""} onChange={(e) => { setProfile({ ...profile, years_experience: e.target.value ? +e.target.value : null }); setProfileDirty(true); }} />
            </div>
            <div>
              <label className="text-[11px] text-muted-foreground">People trained</label>
              <Input type="number" value={profile.people_trained ?? ""} onChange={(e) => { setProfile({ ...profile, people_trained: e.target.value ? +e.target.value : null }); setProfileDirty(true); }} />
            </div>
          </div>
        )}
      </section>

      {/* Proof Vault */}
      <section>
        <h3 className="text-sm font-semibold mb-2">Proof Vault</h3>
        <div className="rounded-lg border bg-muted/30 p-3 mb-3">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-2">
            <Select value={draft.proof_type} onValueChange={(v) => setDraft({ ...draft, proof_type: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PROOF_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
            <Input placeholder="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="md:col-span-2" />
            <Select value={draft.lanes} onValueChange={(v) => setDraft({ ...draft, lanes: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{LANES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
            </Select>
            <Input placeholder="External URL (optional)" value={draft.external_url} onChange={(e) => setDraft({ ...draft, external_url: e.target.value })} />
            <Button onClick={addProof} className="gap-1"><Plus className="w-4 h-4" /> Add</Button>
          </div>
          <Textarea placeholder="Body / quote / details" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} className="mt-2 h-16 text-xs" />
        </div>

        <div className="flex gap-2 items-center mb-2">
          <span className="text-xs text-muted-foreground">Filter lane:</span>
          <Select value={filterLane} onValueChange={setFilterLane}>
            <SelectTrigger className="w-40 h-8"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {LANES.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
            </SelectContent>
          </Select>
          <span className="text-xs text-muted-foreground ml-auto">{filteredProofs.length} items</span>
        </div>

        {filteredProofs.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">No proof items yet.</div>
        ) : (
          <div className="space-y-2">
            {filteredProofs.map(p => (
              <div key={p.id} className="border rounded-lg p-3 flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Badge variant="outline" className="text-[10px]">{p.proof_type}</Badge>
                    {p.lanes?.map(l => <Badge key={l} variant="outline" className="text-[10px]">{l}</Badge>)}
                    <span className="text-sm font-medium">{p.title}</span>
                  </div>
                  {p.body && <p className="text-xs text-muted-foreground line-clamp-3">{p.body}</p>}
                  {p.external_url && <a href={p.external_url} target="_blank" rel="noopener" className="text-[11px] text-primary hover:underline">{p.external_url}</a>}
                </div>
                <Button size="sm" variant="ghost" className="h-7 px-2 text-destructive" onClick={() => removeProof(p.id)}><Trash2 className="w-3 h-3" /></Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
