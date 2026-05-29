import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Copy, Check, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { OnboardingState } from "@/hooks/useOnboardingState";

interface Props {
  state: OnboardingState;
  onComplete: () => Promise<void>;
  onBack: () => void;
}

export default function StepShare({ state, onComplete, onBack }: Props) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const slug = useMemo(() => {
    const name = state.profile?.display_name?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "your-coach";
    return name.slice(0, 40);
  }, [state.profile?.display_name]);

  const shareUrl = `${window.location.origin}/${slug}`;

  const copy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({ title: "Link copied" });
    setTimeout(() => setCopied(false), 2000);
  };

  const finish = async () => {
    await onComplete();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-6 w-6 text-primary" />
        <h2 className="text-2xl font-semibold">You're live</h2>
      </div>
      <p className="text-muted-foreground">Share this link to start taking bookings. You can customize everything in Settings.</p>
      <div className="flex gap-2">
        <Input value={shareUrl} readOnly className="font-mono text-sm" />
        <Button onClick={copy} variant="secondary" className="shrink-0">
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
        </Button>
      </div>
      <div className="rounded-lg border p-4 bg-muted/30 space-y-2">
        <div className="text-sm font-medium">Quick recap</div>
        <ul className="text-sm text-muted-foreground space-y-1">
          <li>Profile: {state.profile?.display_name || "—"}</li>
          <li>Offer: {state.offer?.title || "—"}</li>
          <li>Calendar: {state.calendar?.provider || "—"}</li>
          <li>Payments: {state.payments?.connected ? "connected" : "skipped"}</li>
        </ul>
      </div>
      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onBack}>Back</Button>
        <Button onClick={finish}>Go to dashboard</Button>
      </div>
    </div>
  );
}
