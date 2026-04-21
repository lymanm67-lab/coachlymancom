import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { PLATFORM_TYPES, STAGES, STAGE_LABELS, type Opportunity, type BrandLane } from "./types";

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  userId: string;
  lanes: BrandLane[];
  editing?: Opportunity | null;
}

export const BOPAOpportunityForm = ({ open, onClose, onSaved, userId, lanes, editing }: Props) => {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Partial<Opportunity>>({});

  useEffect(() => {
    setForm(editing ?? { platform_type: "podcast", stage: "to_research", is_warm: false, brand_lane_ids: [] });
  }, [editing, open]);

  const set = (k: keyof Opportunity, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    if (!form.name) { toast({ title: "Name required", variant: "destructive" }); return; }
    setSaving(true);
    const payload = {
      user_id: userId,
      name: form.name,
      platform_type: form.platform_type ?? "podcast",
      niche: form.niche ?? null,
      audience_description: form.audience_description ?? null,
      audience_size: form.audience_size ?? null,
      website: form.website ?? null,
      contact_name: form.contact_name ?? null,
      contact_email: form.contact_email ?? null,
      contact_phone: form.contact_phone ?? null,
      location: form.location ?? null,
      is_warm: !!form.is_warm,
      brand_lane_ids: form.brand_lane_ids ?? [],
      stage: form.stage ?? "to_research",
      notes: form.notes ?? null,
    };
    const { data, error } = editing
      ? await supabase.from("bopa_opportunities").update(payload).eq("id", editing.id).select().single()
      : await supabase.from("bopa_opportunities").insert(payload).select().single();
    if (error) {
      toast({ title: "Save failed", description: error.message, variant: "destructive" });
    } else {
      if (!editing && data) {
        await supabase.from("bopa_scores").insert({ opportunity_id: data.id, user_id: userId });
      }
      toast({ title: editing ? "Updated" : "Created" });
      onSaved();
      onClose();
    }
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Opportunity" : "New Opportunity"}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="md:col-span-2">
            <Label>Name *</Label>
            <Input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)} placeholder="e.g. The Leadership Podcast" />
          </div>
          <div>
            <Label>Platform</Label>
            <Select value={form.platform_type} onValueChange={(v) => set("platform_type", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{PLATFORM_TYPES.map((p) => <SelectItem key={p} value={p}>{p.replace(/_/g, " ")}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label>Stage</Label>
            <Select value={form.stage} onValueChange={(v) => set("stage", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{STAGES.map((s) => <SelectItem key={s} value={s}>{STAGE_LABELS[s]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div><Label>Niche</Label><Input value={form.niche ?? ""} onChange={(e) => set("niche", e.target.value)} /></div>
          <div><Label>Audience size</Label><Input type="number" value={form.audience_size ?? ""} onChange={(e) => set("audience_size", parseInt(e.target.value) || null)} /></div>
          <div className="md:col-span-2"><Label>Audience description</Label><Textarea rows={2} value={form.audience_description ?? ""} onChange={(e) => set("audience_description", e.target.value)} /></div>
          <div><Label>Website</Label><Input value={form.website ?? ""} onChange={(e) => set("website", e.target.value)} /></div>
          <div><Label>Location</Label><Input value={form.location ?? ""} onChange={(e) => set("location", e.target.value)} /></div>
          <div><Label>Contact name</Label><Input value={form.contact_name ?? ""} onChange={(e) => set("contact_name", e.target.value)} /></div>
          <div><Label>Contact email</Label><Input value={form.contact_email ?? ""} onChange={(e) => set("contact_email", e.target.value)} /></div>
          <div><Label>Contact phone</Label><Input value={form.contact_phone ?? ""} onChange={(e) => set("contact_phone", e.target.value)} /></div>
          <div className="flex items-center gap-2 mt-6">
            <Checkbox id="warm" checked={!!form.is_warm} onCheckedChange={(v) => set("is_warm", !!v)} />
            <Label htmlFor="warm">Warm lead</Label>
          </div>
          <div className="md:col-span-2">
            <Label>Brand lanes</Label>
            <div className="flex flex-wrap gap-2 mt-1">
              {lanes.map((l) => {
                const checked = (form.brand_lane_ids ?? []).includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      const cur = form.brand_lane_ids ?? [];
                      set("brand_lane_ids", checked ? cur.filter((id) => id !== l.id) : [...cur, l.id]);
                    }}
                    className={`px-3 py-1 rounded-full text-xs border transition ${checked ? "bg-primary/20 border-primary text-primary" : "border-border text-muted-foreground"}`}
                  >
                    {l.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-2"><Label>Notes</Label><Textarea rows={3} value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} /></div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
