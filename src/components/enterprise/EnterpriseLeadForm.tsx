import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";

export default function EnterpriseLeadForm() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    team_size: "",
    plan_interest: "starter",
    message: "",
  });

  const update = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name || !form.contact_name || !form.email) return;
    setLoading(true);

    const { error } = await supabase.from("enterprise_leads").insert(form as any);

    if (error) {
      toast.error("Failed to submit. Please try again.");
      console.error(error);
    } else {
      setSubmitted(true);
      toast.success("Thank you! We'll be in touch within 24 hours.");
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="text-center space-y-4 py-8">
        <CheckCircle className="w-12 h-12 text-accent mx-auto" />
        <h3 className="font-heading text-xl font-bold text-foreground">Request Received!</h3>
        <p className="font-body text-muted-foreground text-sm">Our enterprise team will contact you within 24 hours to schedule a consultation.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <Input
          placeholder="Company Name *"
          value={form.company_name}
          onChange={(e) => update("company_name", e.target.value)}
          required
          className="bg-background"
        />
        <Input
          placeholder="Your Name *"
          value={form.contact_name}
          onChange={(e) => update("contact_name", e.target.value)}
          required
          className="bg-background"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Input
          type="email"
          placeholder="Work Email *"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          required
          className="bg-background"
        />
        <Input
          placeholder="Phone (optional)"
          value={form.phone}
          onChange={(e) => update("phone", e.target.value)}
          className="bg-background"
        />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <select
          value={form.team_size}
          onChange={(e) => update("team_size", e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Team Size</option>
          <option value="1-10">1–10</option>
          <option value="11-50">11–50</option>
          <option value="51-200">51–200</option>
          <option value="200+">200+</option>
        </select>
        <select
          value={form.plan_interest}
          onChange={(e) => update("plan_interest", e.target.value)}
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="starter">Starter ($5,000/mo)</option>
          <option value="growth">Growth ($12,000/mo)</option>
          <option value="enterprise">Enterprise (Custom)</option>
        </select>
      </div>
      <textarea
        placeholder="Tell us about your organization's needs..."
        value={form.message}
        onChange={(e) => update("message", e.target.value)}
        rows={3}
        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
      />
      <Button type="submit" size="lg" disabled={loading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground font-bold py-6">
        {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
        Request Enterprise Consultation <ArrowRight className="ml-2 w-5 h-5" />
      </Button>
    </form>
  );
}
