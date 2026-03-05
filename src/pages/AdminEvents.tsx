import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Eye, EyeOff, Calendar, MapPin, Users } from "lucide-react";
import { format } from "date-fns";

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  event_date: string;
  end_date: string | null;
  location: string | null;
  location_type: string;
  image_url: string | null;
  capacity: number | null;
  tier: string;
  pathway: string | null;
  is_published: boolean;
  created_at: string;
}

const emptyEvent = {
  title: "", slug: "", description: "", event_date: "", end_date: "",
  location: "", location_type: "virtual", image_url: "", capacity: "",
  tier: "free", pathway: "general", is_published: false,
};

const AdminEvents = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [events, setEvents] = useState<Event[]>([]);
  const [regCounts, setRegCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Event | null>(null);
  const [form, setForm] = useState(emptyEvent);
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const [evtRes, regRes] = await Promise.all([
      supabase.from("events").select("*").order("event_date", { ascending: false }),
      supabase.from("event_registrations").select("event_id").eq("status", "registered"),
    ]);
    setEvents(evtRes.data || []);
    const counts: Record<string, number> = {};
    (regRes.data || []).forEach((r: any) => { counts[r.event_id] = (counts[r.event_id] || 0) + 1; });
    setRegCounts(counts);
    setLoading(false);
  };

  useEffect(() => { if (isAdmin) fetchData(); }, [isAdmin]);

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  const openNew = () => { setEditing(null); setForm(emptyEvent); setDialogOpen(true); };
  const openEdit = (e: Event) => {
    setEditing(e);
    setForm({
      title: e.title, slug: e.slug, description: e.description || "",
      event_date: e.event_date ? e.event_date.slice(0, 16) : "",
      end_date: e.end_date ? e.end_date.slice(0, 16) : "",
      location: e.location || "", location_type: e.location_type,
      image_url: e.image_url || "", capacity: e.capacity?.toString() || "",
      tier: e.tier, pathway: e.pathway || "general", is_published: e.is_published,
    });
    setDialogOpen(true);
  };

  const save = async () => {
    setSaving(true);
    const payload: any = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      description: form.description || null,
      event_date: form.event_date,
      end_date: form.end_date || null,
      location: form.location || null,
      location_type: form.location_type,
      image_url: form.image_url || null,
      capacity: form.capacity ? parseInt(form.capacity) : null,
      tier: form.tier,
      pathway: form.pathway,
      is_published: form.is_published,
    };

    if (editing) {
      const { error } = await supabase.from("events").update(payload).eq("id", editing.id);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Event updated");
    } else {
      const { error } = await supabase.from("events").insert(payload);
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Event created");
    }
    setSaving(false);
    setDialogOpen(false);
    fetchData();
  };

  const deleteEvent = async (id: string) => {
    if (!confirm("Delete this event?")) return;
    await supabase.from("event_registrations").delete().eq("event_id", id);
    await supabase.from("events").delete().eq("id", id);
    toast.success("Event deleted");
    fetchData();
  };

  const togglePublish = async (e: Event) => {
    await supabase.from("events").update({ is_published: !e.is_published }).eq("id", e.id);
    toast.success(e.is_published ? "Unpublished" : "Published");
    fetchData();
  };

  if (checking || !isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Helmet><title>Manage Events | Admin</title></Helmet>
      <Header />

      <main className="pt-20 pb-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-heading font-bold text-foreground">Event Manager</h1>
              <p className="text-sm text-muted-foreground">{events.length} events</p>
            </div>
            <Button onClick={openNew} className="gap-2"><Plus className="w-4 h-4" /> New Event</Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>
          ) : events.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No events yet. Create your first event.</p>
            </CardContent></Card>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead className="w-36">Date</TableHead>
                    <TableHead className="w-24">Type</TableHead>
                    <TableHead className="w-20">Tier</TableHead>
                    <TableHead className="w-24">Pathway</TableHead>
                    <TableHead className="w-24">RSVPs</TableHead>
                    <TableHead className="w-20">Status</TableHead>
                    <TableHead className="w-28">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {events.map(evt => {
                    const regs = regCounts[evt.id] || 0;
                    const isPast = new Date(evt.event_date) < new Date();
                    return (
                      <TableRow key={evt.id} className={isPast ? "opacity-60" : ""}>
                        <TableCell>
                          <p className="font-medium text-sm">{evt.title}</p>
                          {evt.location && <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{evt.location}</p>}
                        </TableCell>
                        <TableCell className="text-sm">{format(new Date(evt.event_date), "MMM d, yyyy h:mm a")}</TableCell>
                        <TableCell><Badge variant="outline" className="text-xs capitalize">{evt.location_type}</Badge></TableCell>
                        <TableCell><Badge variant="outline" className="text-xs">{evt.tier}</Badge></TableCell>
                        <TableCell><Badge variant="outline" className="text-xs capitalize">{evt.pathway}</Badge></TableCell>
                        <TableCell className="text-sm">
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" />{regs}{evt.capacity ? `/${evt.capacity}` : ""}</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={evt.is_published ? "default" : "secondary"} className="text-xs">
                            {evt.is_published ? "Live" : "Draft"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => togglePublish(evt)}>
                              {evt.is_published ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(evt)}><Pencil className="w-3.5 h-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => deleteEvent(evt.id)}><Trash2 className="w-3.5 h-3.5" /></Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </main>

      {/* Event Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Event" : "New Event"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: f.slug || slugify(e.target.value) }))} /></div>
            <div><Label>Slug</Label><Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} /></div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Start Date/Time *</Label><Input type="datetime-local" value={form.event_date} onChange={e => setForm(f => ({ ...f, event_date: e.target.value }))} /></div>
              <div><Label>End Date/Time</Label><Input type="datetime-local" value={form.end_date} onChange={e => setForm(f => ({ ...f, end_date: e.target.value }))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Location Type</Label>
                <Select value={form.location_type} onValueChange={v => setForm(f => ({ ...f, location_type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="virtual">Virtual</SelectItem>
                    <SelectItem value="in-person">In-Person</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Location / Link</Label><Input value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="Zoom link or venue" /></div>
            </div>
            <div><Label>Image URL</Label><Input value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} /></div>
            <div className="grid grid-cols-3 gap-3">
              <div><Label>Capacity</Label><Input type="number" value={form.capacity} onChange={e => setForm(f => ({ ...f, capacity: e.target.value }))} placeholder="Unlimited" /></div>
              <div>
                <Label>Tier</Label>
                <Select value={form.tier} onValueChange={v => setForm(f => ({ ...f, tier: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="free">Free</SelectItem><SelectItem value="premium">Premium</SelectItem></SelectContent>
                </Select>
              </div>
              <div>
                <Label>Pathway</Label>
                <Select value={form.pathway} onValueChange={v => setForm(f => ({ ...f, pathway: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="coaching">Coaching</SelectItem>
                    <SelectItem value="sacred-greeks">Sacred Greeks</SelectItem>
                    <SelectItem value="compliance">Compliance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={form.is_published} onCheckedChange={v => setForm(f => ({ ...f, is_published: v }))} />
              <Label>Published</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={save} disabled={saving || !form.title || !form.event_date}>{saving ? "Saving..." : editing ? "Update" : "Create"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEvents;
