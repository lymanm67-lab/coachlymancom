import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Rocket, Loader2 } from "lucide-react";

export type LaunchpadFormValues = {
  offer_name: string;
  promise: string;
  audience: string;
  pillar: "Faith" | "Compliance" | "Coaching" | "Finance";
  price: string;
  proof_points: string;
  email: string;
  name: string;
};

interface Props {
  mode: "full" | "preview";
  onSubmit: (values: LaunchpadFormValues) => Promise<void> | void;
  loading: boolean;
}

const DEFAULTS: LaunchpadFormValues = {
  offer_name: "",
  promise: "",
  audience: "",
  pillar: "Coaching",
  price: "",
  proof_points: "",
  email: "",
  name: "",
};

export default function LaunchpadForm({ mode, onSubmit, loading }: Props) {
  const [values, setValues] = useState<LaunchpadFormValues>(DEFAULTS);
  const update = (k: keyof LaunchpadFormValues, v: string) =>
    setValues((p) => ({ ...p, [k]: v }));

  const valid =
    values.offer_name.trim() &&
    values.promise.trim() &&
    values.audience.trim() &&
    values.price.trim() &&
    (mode === "full" || (values.email.trim() && /.+@.+\..+/.test(values.email)));

  return (
    <motion.form
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && !loading) onSubmit(values);
      }}
      className="space-y-5"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="offer_name">Offer name</Label>
          <Input id="offer_name" value={values.offer_name} onChange={(e) => update("offer_name", e.target.value)} placeholder="Compliance Accelerator" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="pillar">Pillar</Label>
          <Select value={values.pillar} onValueChange={(v) => update("pillar", v)}>
            <SelectTrigger id="pillar"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Faith">Faith</SelectItem>
              <SelectItem value="Compliance">Compliance</SelectItem>
              <SelectItem value="Coaching">Coaching</SelectItem>
              <SelectItem value="Finance">Finance</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="promise">One-sentence promise</Label>
        <Input id="promise" value={values.promise} onChange={(e) => update("promise", e.target.value)} placeholder="Help small contractors pass federal compliance audits in 30 days." required />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="audience">Target audience</Label>
          <Input id="audience" value={values.audience} onChange={(e) => update("audience", e.target.value)} placeholder="Small federal contractors" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="price">Price point</Label>
          <Input id="price" value={values.price} onChange={(e) => update("price", e.target.value)} placeholder="$2,500 / mo" required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="proof_points">Proof points or existing assets (optional)</Label>
        <Textarea id="proof_points" value={values.proof_points} onChange={(e) => update("proof_points", e.target.value)} rows={3} placeholder="Past wins, testimonials, certifications, anything that builds trust." />
      </div>

      {mode === "preview" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Your name</Label>
            <Input id="name" value={values.name} onChange={(e) => update("name", e.target.value)} placeholder="Optional" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email (to receive preview)</Label>
            <Input id="email" type="email" value={values.email} onChange={(e) => update("email", e.target.value)} placeholder="you@company.com" required />
          </div>
        </div>
      )}

      <Button type="submit" size="lg" disabled={!valid || loading} className="w-full md:w-auto">
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Building your asset bundle...
          </>
        ) : (
          <>
            <Rocket className="mr-2 h-4 w-4" />
            {mode === "full" ? "Launch the bundle" : "Generate free preview"}
          </>
        )}
      </Button>
      <p className="text-xs text-muted-foreground">
        {mode === "full"
          ? "Full bundle: deck, funnel copy, VSL, 5 emails, 3 social posts, ROI preset."
          : "Free preview: deck outline and VSL hook only. Upgrade in your account for the full bundle."}
      </p>
    </motion.form>
  );
}
