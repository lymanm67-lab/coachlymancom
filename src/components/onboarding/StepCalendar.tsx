import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";
import type { OnboardingState } from "@/hooks/useOnboardingState";

interface Props {
  value: OnboardingState["calendar"];
  onSave: (patch: Partial<OnboardingState>) => Promise<void>;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}

export default function StepCalendar({ value, onSave, onNext, onBack, onSkip }: Props) {
  const [provider, setProvider] = useState<"google" | "outlook" | "default" | undefined>(value?.provider);

  const options: { id: "default" | "google" | "outlook"; label: string; desc: string; icon: any }[] = [
    { id: "default", label: "Use built-in 30-min event", desc: "Fastest. Clients pick a slot, you get an invite.", icon: Clock },
    { id: "google", label: "Connect Google Calendar", desc: "Sync availability automatically.", icon: Calendar },
    { id: "outlook", label: "Connect Outlook", desc: "Sync availability automatically.", icon: Calendar },
  ];

  const handleSave = async () => {
    await onSave({ calendar: { provider: provider ?? "default" } });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">How should clients book you?</h2>
        <p className="text-muted-foreground mt-1">You can change or connect more later in Settings.</p>
      </div>
      <div className="space-y-3">
        {options.map((o) => {
          const Icon = o.icon;
          const active = provider === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => setProvider(o.id)}
              className={`w-full text-left p-4 rounded-lg border transition flex items-start gap-3 ${
                active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
              }`}
            >
              <Icon className="h-5 w-5 mt-0.5 text-primary" />
              <div>
                <div className="font-medium text-sm">{o.label}</div>
                <div className="text-muted-foreground text-xs mt-0.5">{o.desc}</div>
              </div>
            </button>
          );
        })}
      </div>
      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onSkip}>Skip</Button>
          <Button onClick={handleSave}>Continue</Button>
        </div>
      </div>
    </div>
  );
}
