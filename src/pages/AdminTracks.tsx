import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Plus, Trash2, GraduationCap, Save, ChevronUp, ChevronDown } from "lucide-react";

type Module = { type: "audio" | "ebook" | "quiz"; title: string; ref?: string; content?: string };
type Track = {
  id: string;
  title: string;
  slug: string;
  pillar: string;
  description: string | null;
  hero_image_url: string | null;
  price_cents: number;
  stripe_price_id: string | null;
  modules: Module[];
  outcomes: string[];
  duration_minutes: number | null;
  level: string | null;
  certificate_template: string | null;
  published: boolean;
  display_order: number;
};

const emptyTrack = (): Partial<Track> => ({
  title: "", slug: "", pillar: "coaching", description: "",
  hero_image_url: "", price_cents: 0, modules: [], outcomes: [],
  duration_minutes: 60, level: "beginner", certificate_template: "default",
  published: false, display_order: 0,
});

const AdminTracks = () => {
  useRequireAdmin();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Track> | null>(null);
  const [open, setOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("learning_tracks")
      .select("*")
      .order("display_order", { ascending: true });
    setTracks((data as unknown as unknown as Track[]) || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    if (!editing.title || !editing.slug) {
      toast.error("Title and slug required");
      return;
    }
    const payload: any = { ...editing };
    if (payload.id) {
      const { id, ...rest } = payload;
      const { error } = await supabase.from("learning_tracks").update(rest).eq("id", id);
      if (error) return toast.error(error.message);
    } else {
      const { error } = await supabase.from("learning_tracks").insert(payload);
      if (error) return toast.error(error.message);
    }
    toast.success("Saved");
    setOpen(false);
    setEditing(null);
    load();
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this track?")) return;
    const { error } = await supabase.from("learning_tracks").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted");
    load();
  };

  const addModule = () => {
    if (!editing) return;
    const modules = [...(editing.modules || [])];
    modules.push({ type: "audio", title: "New module", ref: "" });
    setEditing({ ...editing, modules });
  };
  const updateModule = (i: number, patch: Partial<Module>) => {
    if (!editing) return;
    const modules = [...(editing.modules || [])];
    modules[i] = { ...modules[i], ...patch };
    setEditing({ ...editing, modules });
  };
  const moveModule = (i: number, dir: -1 | 1) => {
    if (!editing) return;
    const modules = [...(editing.modules || [])];
    const j = i + dir;
    if (j < 0 || j >= modules.length) return;
    [modules[i], modules[j]] = [modules[j], modules[i]];
    setEditing({ ...editing, modules });
  };
  const removeModule = (i: number) => {
    if (!editing) return;
    const modules = (editing.modules || []).filter((_, idx) => idx !== i);
    setEditing({ ...editing, modules });
  };

  return (
    <div className="min-h-screen bg-dark-section p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <GraduationCap className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Learning Tracks</h1>
              <p className="text-muted-foreground">Build packaged courses from your audio + ebook library.</p>
            </div>
          </div>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setEditing(null); }}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditing(emptyTrack())}>
                <Plus className="mr-1 h-4 w-4" /> New Track
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{editing?.id ? "Edit Track" : "New Track"}</DialogTitle>
              </DialogHeader>
              {editing && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm">Title</label>
                      <Input value={editing.title || ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm">Slug</label>
                      <Input value={editing.slug || ""} onChange={(e) => setEditing({ ...editing, slug: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm">Pillar</label>
                      <Select value={editing.pillar} onValueChange={(v) => setEditing({ ...editing, pillar: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="coaching">Coaching (Gold)</SelectItem>
                          <SelectItem value="faith">Faith (Amber)</SelectItem>
                          <SelectItem value="compliance">Compliance (Teal)</SelectItem>
                          <SelectItem value="capital">Capital (Emerald)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label className="text-sm">Price (USD)</label>
                      <Input type="number" value={(editing.price_cents || 0) / 100} onChange={(e) => setEditing({ ...editing, price_cents: Math.round(Number(e.target.value) * 100) })} />
                    </div>
                    <div>
                      <label className="text-sm">Stripe Price ID (optional)</label>
                      <Input value={editing.stripe_price_id || ""} onChange={(e) => setEditing({ ...editing, stripe_price_id: e.target.value })} />
                    </div>
                    <div>
                      <label className="text-sm">Duration (minutes)</label>
                      <Input type="number" value={editing.duration_minutes || 0} onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) })} />
                    </div>
                  </div>
                  <div>
                    <label className="text-sm">Description</label>
                    <Textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm">Hero image URL</label>
                    <Input value={editing.hero_image_url || ""} onChange={(e) => setEditing({ ...editing, hero_image_url: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-sm">Outcomes (one per line)</label>
                    <Textarea
                      value={(editing.outcomes || []).join("\n")}
                      onChange={(e) => setEditing({ ...editing, outcomes: e.target.value.split("\n").filter(Boolean) })}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-sm font-bold">Modules</label>
                      <Button size="sm" variant="outline" onClick={addModule}>
                        <Plus className="h-3 w-3 mr-1" /> Add module
                      </Button>
                    </div>
                    {(editing.modules || []).map((m, i) => (
                      <Card key={i} className="bg-card/50">
                        <CardContent className="p-3 space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground w-6">#{i + 1}</span>
                            <Select value={m.type} onValueChange={(v) => updateModule(i, { type: v as any })}>
                              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="audio">Audio</SelectItem>
                                <SelectItem value="ebook">Ebook</SelectItem>
                                <SelectItem value="quiz">Quiz</SelectItem>
                              </SelectContent>
                            </Select>
                            <Input className="flex-1" placeholder="Module title" value={m.title} onChange={(e) => updateModule(i, { title: e.target.value })} />
                            <Button size="icon" variant="ghost" onClick={() => moveModule(i, -1)}><ChevronUp className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => moveModule(i, 1)}><ChevronDown className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" onClick={() => removeModule(i)}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                          <Input placeholder="Resource URL (audio file, ebook URL)" value={m.ref || ""} onChange={(e) => updateModule(i, { ref: e.target.value })} />
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch checked={editing.published || false} onCheckedChange={(v) => setEditing({ ...editing, published: v })} />
                    <label className="text-sm">Published</label>
                  </div>

                  <Button className="w-full" onClick={save}>
                    <Save className="mr-1 h-4 w-4" /> Save Track
                  </Button>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <p className="text-muted-foreground">Loading...</p>
        ) : tracks.length === 0 ? (
          <Card className="bg-card/50 border-dashed">
            <CardContent className="p-12 text-center">
              <GraduationCap className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground">No tracks yet. Click "New Track" to build your first one.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {tracks.map((t) => (
              <Card key={t.id} className="bg-card/50">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-foreground">{t.title}</h3>
                      <Badge variant="outline" className="text-xs capitalize">{t.pillar}</Badge>
                      {t.published ? <Badge className="text-xs">Published</Badge> : <Badge variant="secondary" className="text-xs">Draft</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      /tracks/{t.slug} · {t.modules?.length || 0} modules · ${(t.price_cents / 100).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => { setEditing(t); setOpen(true); }}>Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => remove(t.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminTracks;
