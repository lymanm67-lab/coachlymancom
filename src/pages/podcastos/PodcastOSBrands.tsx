import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import StudioShell from "@/components/podcastos/StudioShell";
import PodcastOSGate from "@/pages/podcastos/PodcastOSGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePosBrands, usePosUser } from "@/hooks/usePodcastOS";

const EMPTY = {
  brand_name: "",
  show_name: "",
  description: "",
  audience: "",
  voice: "",
  topics: "",
  avoid: "",
  website: "",
  default_cta: "",
};

export default function PodcastOSBrands() {
  const userId = usePosUser();
  const { data: brands, isLoading } = usePosBrands();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const create = async () => {
    if (!userId || !form.brand_name.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("pos_brands").insert({ ...form, user_id: userId });
    setBusy(false);
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
      return;
    }
    setForm(EMPTY);
    qc.invalidateQueries({ queryKey: ["pos-brands"] });
    toast({ title: "Brand profile saved" });
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("pos_brands").delete().eq("id", id);
    if (error) {
      toast({ title: "Could not delete", description: error.message, variant: "destructive" });
      return;
    }
    qc.invalidateQueries({ queryKey: ["pos-brands"] });
  };

  return (
    <PodcastOSGate>
      <Helmet>
        <title>Brand profiles | PodcastOS Studio</title>
        <meta name="description" content="Define your show voice, audience, and calls to action so AI drafts stay on brand." />
      </Helmet>
      <StudioShell>
        <h1 className="mb-6 font-heading text-heading-lg">Brand profiles</h1>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">New brand profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label htmlFor="brand">Brand name</Label>
                <Input id="brand" value={form.brand_name} onChange={set("brand_name")} />
              </div>
              <div>
                <Label htmlFor="show">Show name</Label>
                <Input id="show" value={form.show_name} onChange={set("show_name")} />
              </div>
              <div>
                <Label htmlFor="desc">What the show is about</Label>
                <Textarea id="desc" rows={2} value={form.description} onChange={set("description")} />
              </div>
              <div>
                <Label htmlFor="aud">Target audience</Label>
                <Input id="aud" value={form.audience} onChange={set("audience")} />
              </div>
              <div>
                <Label htmlFor="voice">Tone and voice</Label>
                <Input id="voice" placeholder="Direct, warm, practical" value={form.voice} onChange={set("voice")} />
              </div>
              <div>
                <Label htmlFor="topics">Recurring topics</Label>
                <Input id="topics" value={form.topics} onChange={set("topics")} />
              </div>
              <div>
                <Label htmlFor="avoid">Words and topics to avoid</Label>
                <Input id="avoid" value={form.avoid} onChange={set("avoid")} />
              </div>
              <div>
                <Label htmlFor="site">Website</Label>
                <Input id="site" value={form.website} onChange={set("website")} />
              </div>
              <div>
                <Label htmlFor="cta">Default call to action</Label>
                <Input id="cta" value={form.default_cta} onChange={set("default_cta")} />
              </div>
              <Button disabled={busy || !form.brand_name.trim()} onClick={create}>
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                Save profile
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {isLoading && <p className="text-sm text-muted-foreground">Loading profiles.</p>}
            {(brands ?? []).map((b) => (
              <Card key={b.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
                  <div>
                    <CardTitle className="text-base">{b.brand_name}</CardTitle>
                    {b.show_name && <p className="text-sm text-muted-foreground">{b.show_name}</p>}
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => remove(b.id)} title="Delete">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-1 text-sm text-muted-foreground">
                  {b.description && <p>{b.description}</p>}
                  {b.audience && <p>Audience: {b.audience}</p>}
                  {b.voice && <p>Voice: {b.voice}</p>}
                  {b.default_cta && <p>CTA: {b.default_cta}</p>}
                </CardContent>
              </Card>
            ))}
            {!isLoading && !brands?.length && (
              <p className="text-sm text-muted-foreground">No brand profiles yet.</p>
            )}
          </div>
        </div>
      </StudioShell>
    </PodcastOSGate>
  );
}
