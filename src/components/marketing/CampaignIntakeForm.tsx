import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BRANDS } from "./constants";
import { useCreateCampaign } from "./hooks";
import { ArrowRight, Loader2 } from "lucide-react";

const CampaignIntakeForm = () => {
  const navigate = useNavigate();
  const createCampaign = useCreateCampaign();
  const [form, setForm] = useState({
    brand: "Coach Lyman",
    campaign_name: "",
    offer_type: "",
    audience: "",
    goal: "",
    cta: "",
    notes: "",
  });

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.campaign_name.trim()) return;
    const campaign = await createCampaign.mutateAsync(form);
    navigate(`/admin/marketing/campaigns/${campaign.id}`);
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Brand</Label>
          <Select value={form.brand} onValueChange={(v) => update("brand", v)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {BRANDS.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Campaign Name *</Label>
          <Input value={form.campaign_name} onChange={(e) => update("campaign_name", e.target.value)} placeholder="e.g. Q2 Compliance Launch" required />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Offer Type</Label>
          <Input value={form.offer_type} onChange={(e) => update("offer_type", e.target.value)} placeholder="e.g. Course, Coaching, Workshop" />
        </div>
        <div className="space-y-2">
          <Label>Target Audience</Label>
          <Input value={form.audience} onChange={(e) => update("audience", e.target.value)} placeholder="e.g. DODD agency owners" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Goal</Label>
        <Input value={form.goal} onChange={(e) => update("goal", e.target.value)} placeholder="e.g. Generate 50 qualified leads" />
      </div>

      <div className="space-y-2">
        <Label>Primary CTA</Label>
        <Input value={form.cta} onChange={(e) => update("cta", e.target.value)} placeholder="e.g. Book a Strategy Call" />
      </div>

      <div className="space-y-2">
        <Label>Notes</Label>
        <Textarea value={form.notes} onChange={(e) => update("notes", e.target.value)} placeholder="Additional context, constraints, or ideas..." rows={3} />
      </div>

      <Button type="submit" disabled={createCampaign.isPending} className="bg-accent hover:bg-accent/90 text-accent-foreground font-bold gap-2">
        {createCampaign.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
        Create Campaign & Start Workflow
      </Button>
    </form>
  );
};

export default CampaignIntakeForm;
