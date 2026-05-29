import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { OnboardingState } from "@/hooks/useOnboardingState";

interface Props {
  value: OnboardingState["profile"];
  onSave: (patch: Partial<OnboardingState>) => Promise<void>;
  onNext: () => void;
  onSkip: () => void;
}

export default function StepProfile({ value, onSave, onNext, onSkip }: Props) {
  const [displayName, setDisplayName] = useState(value?.display_name ?? "");
  const [bio, setBio] = useState(value?.bio ?? "");
  const [avatarUrl, setAvatarUrl] = useState(value?.avatar_url ?? "");

  const handleSave = async () => {
    await onSave({ profile: { display_name: displayName.trim(), bio: bio.trim(), avatar_url: avatarUrl.trim() } });
    onNext();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Tell clients who you are</h2>
        <p className="text-muted-foreground mt-1">This is what shows up on your public coach page.</p>
      </div>
      <div className="space-y-4">
        <div>
          <Label htmlFor="dn">Display name</Label>
          <Input id="dn" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Coach Lyman" maxLength={80} />
        </div>
        <div>
          <Label htmlFor="av">Headshot URL (optional)</Label>
          <Input id="av" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." maxLength={500} />
        </div>
        <div>
          <Label htmlFor="bio">One-line bio</Label>
          <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="I help entrepreneurs find clarity and grow profit." maxLength={240} rows={3} />
        </div>
      </div>
      <div className="flex justify-between pt-2">
        <Button variant="ghost" onClick={onSkip}>Skip for now</Button>
        <Button onClick={handleSave} disabled={!displayName.trim()}>Continue</Button>
      </div>
    </div>
  );
}
