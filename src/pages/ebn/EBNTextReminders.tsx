import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import EBNShell from "@/components/ebn/EBNShell";
import EBNSeo from "@/components/ebn/EBNSeo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

const schema = z.object({
  first_name: z.string().trim().min(1, "First name is required").max(80),
  last_name: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().email("Enter a valid email").max(255),
  cell_phone: z.string().trim().max(30).regex(/^[0-9+()\-.\s]+$/, "Use numbers only")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Enter a 10 digit cell number"),
});

export default function EBNTextReminders() {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", cell_phone: "" });
  const [agree, setAgree] = useState(false);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = schema.safeParse(form);
    if (!p.success) return toast.error(p.error.issues[0].message);
    if (!agree) return toast.error("Check the box to agree to text reminders");
    setSaving(true);
    const { error } = await supabase.from("ebn_member_contacts").insert({
      first_name: p.data.first_name, last_name: p.data.last_name, email: p.data.email.toLowerCase(),
      cell_phone: p.data.cell_phone, sms_opt_in: true, location_segment: "local", notes: "Text reminder sign up",
    });
    setSaving(false);
    if (error) return toast.error("Could not save. Please try again.");
    setDone(true);
  };

  return (
    <EBNShell title="Text Reminders">
      <EBNSeo page="textReminders" />
      <section className="mx-auto max-w-lg px-4 py-12">
        <h1 className="text-3xl font-bold">Get meeting reminders by text</h1>
        <p className="mt-2 text-muted-foreground">Add your cell number and we will text you before each monthly meeting. Your number stays private to chapter leaders.</p>
        {done ? (
          <p className="mt-8 rounded-xl border p-6 font-semibold">You're set. Watch for a text before our next meeting. Go Bobcats!</p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Input placeholder="First name" value={form.first_name} onChange={set("first_name")} maxLength={80} />
              <Input placeholder="Last name" value={form.last_name} onChange={set("last_name")} maxLength={80} />
            </div>
            <Input type="email" placeholder="Email" value={form.email} onChange={set("email")} maxLength={255} />
            <Input type="tel" placeholder="Cell phone" value={form.cell_phone} onChange={set("cell_phone")} maxLength={30} />
            <label className="flex items-start gap-2 text-sm">
              <Checkbox checked={agree} onCheckedChange={(v) => setAgree(v === true)} className="mt-0.5" />
              <span>Text me Akron-Canton Bobcats meeting reminders. Message and data rates may apply. Reply STOP to opt out at any time.</span>
            </label>
            <Button type="submit" disabled={saving} className="w-full">{saving ? "Saving..." : "Sign me up for texts"}</Button>
          </form>
        )}
      </section>
    </EBNShell>
  );
}
