import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Mic, Plus, Trash2, Sparkles, Star, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";

interface Sample { title: string; text: string; type?: string }
interface Profile {
  id: string;
  name: string;
  is_default: boolean;
  source_samples: Sample[];
  voice_card: any;
  updated_at: string;
}

export default function BrandVoiceAdmin() {
  useRequireAdmin();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);
  const [name, setName] = useState("");
  const [setDefault, setSetDefault] = useState(true);
  const [samples, setSamples] = useState<Sample[]>([
    { title: "", text: "" }, { title: "", text: "" }, { title: "", text: "" },
  ]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("brand_voice_profiles")
      .select("*")
      .order("updated_at", { ascending: false });
    setProfiles((data ?? []) as any);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addSample = () => {
    if (samples.length >= 10) return;
    setSamples([...samples, { title: "", text: "" }]);
  };
  const removeSample = (i: number) => setSamples(samples.filter((_, idx) => idx !== i));
  const updateSample = (i: number, field: keyof Sample, value: string) => {
    setSamples(samples.map((s, idx) => idx === i ? { ...s, [field]: value } : s));
  };

  const reset = () => {
    setName("");
    setSetDefault(true);
    setSamples([{ title: "", text: "" }, { title: "", text: "" }, { title: "", text: "" }]);
    setEditingId(null);
  };

  const train = async () => {
    if (!name.trim()) return toast.error("Give the voice a name");
    const valid = samples.filter(s => s.text.trim().length >= 50);
    if (valid.length < 3) return toast.error("Add at least 3 samples of 50+ characters each");

    setTraining(true);
    try {
      const { data, error } = await supabase.functions.invoke("brand-voice-train", {
        body: { name: name.trim(), samples: valid, set_default: setDefault, profile_id: editingId },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      toast.success("Voice trained and saved");
      reset();
      load();
    } catch (e: any) {
      toast.error(e.message || "Training failed");
    } finally {
      setTraining(false);
    }
  };

  const setAsDefault = async (id: string) => {
    await supabase.from("brand_voice_profiles").update({ is_default: false }).neq("id", id);
    await supabase.from("brand_voice_profiles").update({ is_default: true }).eq("id", id);
    toast.success("Default voice updated");
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this voice profile?")) return;
    await supabase.from("brand_voice_profiles").delete().eq("id", id);
    toast.success("Deleted");
    load();
  };

  const editProfile = (p: Profile) => {
    setEditingId(p.id);
    setName(p.name);
    setSetDefault(p.is_default);
    setSamples(p.source_samples?.length ? p.source_samples : [{ title: "", text: "" }]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <Helmet>
        <title>Brand Voice Trainer | Coach Lyman Admin</title>
      </Helmet>

      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold flex items-center gap-2">
          <Mic className="w-7 h-7 text-accent" /> Brand Voice Trainer
        </h1>
        <p className="text-muted-foreground mt-2">
          Paste 3 to 10 samples of your writing. The AI distills your voice and every future
          generator (VSL, email, social, Offer Launchpad) will sound like you.
        </p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            {editingId ? "Update voice profile" : "Train a new voice"}
          </CardTitle>
          <CardDescription>One training call. Cached 24h. Counts toward your daily AI quota.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Profile name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Coach Lyman primary voice" />
          </div>

          <div className="space-y-3">
            <Label>Writing samples ({samples.length}/10)</Label>
            {samples.map((s, i) => (
              <div key={i} className="border border-border rounded-lg p-3 space-y-2">
                <div className="flex gap-2 items-center">
                  <Input
                    value={s.title}
                    onChange={e => updateSample(i, "title", e.target.value)}
                    placeholder={`Sample ${i + 1} label (optional)`}
                    className="flex-1"
                  />
                  {samples.length > 3 && (
                    <Button variant="ghost" size="icon" onClick={() => removeSample(i)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
                <Textarea
                  value={s.text}
                  onChange={e => updateSample(i, "text", e.target.value)}
                  placeholder="Paste a past post, email, script, or VSL (50+ characters)"
                  rows={5}
                />
                <p className="text-xs text-muted-foreground">{s.text.length} chars</p>
              </div>
            ))}
            {samples.length < 10 && (
              <Button variant="outline" size="sm" onClick={addSample}>
                <Plus className="w-4 h-4 mr-1" /> Add sample
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Switch checked={setDefault} onCheckedChange={setSetDefault} id="default" />
            <Label htmlFor="default">Set as default voice for all AI generators</Label>
          </div>

          <div className="flex gap-2">
            <Button onClick={train} disabled={training} className="bg-accent text-accent-foreground">
              {training ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Training…</> : <><Sparkles className="w-4 h-4 mr-2" />{editingId ? "Retrain" : "Train voice"}</>}
            </Button>
            {editingId && <Button variant="ghost" onClick={reset}>Cancel</Button>}
          </div>
        </CardContent>
      </Card>

      <h2 className="text-xl font-display font-bold mb-3">Saved profiles</h2>
      {loading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : profiles.length === 0 ? (
        <p className="text-muted-foreground">No profiles yet. Train your first voice above.</p>
      ) : (
        <div className="space-y-3">
          {profiles.map(p => {
            const card = p.voice_card || {};
            return (
              <Card key={p.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{p.name}</h3>
                        {p.is_default && <Badge className="bg-accent text-accent-foreground"><Star className="w-3 h-3 mr-1" />Default</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{(p.source_samples || []).length} samples · updated {new Date(p.updated_at).toLocaleDateString()}</p>
                    </div>
                    <div className="flex gap-1">
                      {!p.is_default && <Button variant="outline" size="sm" onClick={() => setAsDefault(p.id)}>Set default</Button>}
                      <Button variant="outline" size="sm" onClick={() => editProfile(p)}>Edit</Button>
                      <Button variant="ghost" size="icon" onClick={() => remove(p.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
                    </div>
                  </div>
                  {card.tone?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {card.tone.map((t: string) => <Badge key={t} variant="secondary">{t}</Badge>)}
                    </div>
                  )}
                  {card.notes && <p className="text-sm text-muted-foreground italic">{card.notes}</p>}
                  {card.vocabulary?.signature_phrases?.length > 0 && (
                    <p className="text-xs text-muted-foreground mt-2">
                      <span className="font-semibold">Signature phrases:</span> {card.vocabulary.signature_phrases.slice(0, 6).join(" · ")}
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
