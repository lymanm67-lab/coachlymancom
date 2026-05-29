import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { OnboardingState } from "@/hooks/useOnboardingState";

interface Props {
  value: OnboardingState["offer"];
  onSave: (patch: Partial<OnboardingState>) => Promise<void>;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}

const TEMPLATES = [
  { id: "discovery-call", title: "Free 30-min Discovery Call", price: 0 },
  { id: "clarity-session", title: "90-min Clarity Session", price: 29700 },
  { id: "monthly-coaching", title: "Monthly 1:1 Coaching", price: 99700 },
];

export default function StepOffer({ value, onSave, onNext, onBack, onSkip }: Props) {
  const [title, setTitle] = useState(value?.title ?? "");
  const [priceDollars, setPriceDollars] = useState(value?.price_cents ? String(value.price_cents / 100) : "");
  const [templateId, setTemplateId] = useState(value?.template_id ?? "");

  const pick = (t: typeof TEMPLATES[number]) => {
    setTemplateId(t.id);
    setTitle(t.title);
    setPriceDollars(String(t.price / 100));
  };

  const handleSave = async () => {
    const cents = Math.max(0, Math.round((parseFloat(priceDollars) || 0) * 100));
    await onSave({ offer: { title: title.trim(), price_cents: cents, template_id: templateId } });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Pick your first offer</h2>
        <p className="text-muted-foreground mt-1">Start with one. You can add more later.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {TEMPLATES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => pick(t)}
            className={`text-left p-4 rounded-lg border transition ${
              templateId === t.id ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
            }`}
          >
            <div className="font-medium text-sm">{t.title}</div>
            <div className="text-muted-foreground text-xs mt-1">{t.price === 0 ? "Free" : `$${(t.price / 100).toFixed(0)}`}</div>
          </button>
        ))}
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor="ot">Offer title</Label>
          <Input id="ot" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Strategy Session" maxLength={120} />
        </div>
        <div>
          <Label htmlFor="op">Price (USD)</Label>
          <Input id="op" type="number" min="0" step="1" value={priceDollars} onChange={(e) => setPriceDollars(e.target.value)} placeholder="297" />
        </div>
      </div>
      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onSkip}>Skip</Button>
          <Button onClick={handleSave} disabled={!title.trim()}>Continue</Button>
        </div>
      </div>
    </div>
  );
}
