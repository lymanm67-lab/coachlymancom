import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CreditCard, CheckCircle2 } from "lucide-react";
import type { OnboardingState } from "@/hooks/useOnboardingState";

interface Props {
  value: OnboardingState["payments"];
  onSave: (patch: Partial<OnboardingState>) => Promise<void>;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}

export default function StepPayments({ value, onSave, onNext, onBack, onSkip }: Props) {
  const [connected, setConnected] = useState(!!value?.connected);

  const handleConnect = async () => {
    setConnected(true);
    await onSave({ payments: { connected: true } });
  };

  const handleContinue = async () => {
    if (!value?.connected && !connected) {
      await onSave({ payments: { skipped: true } });
    }
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Get paid</h2>
        <p className="text-muted-foreground mt-1">Connect Stripe so clients can pay for your offers. You can do this later.</p>
      </div>
      <div className="p-6 rounded-lg border bg-card">
        {connected ? (
          <div className="flex items-center gap-3 text-sm">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span>Stripe marked as connected. Finish setup in Settings → Payments.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <CreditCard className="h-6 w-6 text-primary mt-0.5" />
              <div>
                <div className="font-medium">Stripe</div>
                <div className="text-sm text-muted-foreground">Credit cards, ACH, Apple Pay, and BNPL.</div>
              </div>
            </div>
            <Button variant="secondary" onClick={handleConnect}>Mark Stripe connected</Button>
          </div>
        )}
      </div>
      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={onSkip}>Skip for now</Button>
          <Button onClick={handleContinue}>Continue</Button>
        </div>
      </div>
    </div>
  );
}
