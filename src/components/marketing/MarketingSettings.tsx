import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Settings as SettingsIcon } from "lucide-react";

const MarketingSettings = () => {
  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure brand voice, defaults, and writing rules</p>
      </div>

      <div className="grid gap-6 max-w-2xl">
        {/* Brand voice */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="font-heading text-base font-bold text-foreground">Brand Voice Preferences</h2>
          <div className="space-y-3">
            <div className="space-y-2">
              <Label>Tone</Label>
              <Input defaultValue="Clear, direct, purpose-driven, faith-aligned but accessible" />
            </div>
            <div className="space-y-2">
              <Label>Avoid</Label>
              <Input defaultValue="Generic coaching language, corporate jargon, em dashes" />
            </div>
          </div>
        </div>

        {/* CTA defaults */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="font-heading text-base font-bold text-foreground">CTA Defaults</h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Coach Lyman</Label>
              <Input defaultValue="Find Your Path" />
            </div>
            <div className="space-y-2">
              <Label>FDCA</Label>
              <Input defaultValue="Book a Compliance Call" />
            </div>
            <div className="space-y-2">
              <Label>Sacred Greeks</Label>
              <Input defaultValue="Start the Training" />
            </div>
            <div className="space-y-2">
              <Label>Growth Tools</Label>
              <Input defaultValue="Meet the Partner" />
            </div>
          </div>
        </div>

        {/* Writing rules */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <h2 className="font-heading text-base font-bold text-foreground">Writing Rules</h2>
          <Textarea
            rows={5}
            defaultValue={`- No em dashes (use commas or periods instead)
- Keep sentences under 20 words when possible
- Lead with the reader's problem, not the solution
- Use "you" more than "we" or "I"
- Avoid superlatives without proof
- Include specific numbers when available`}
          />
        </div>

        <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold w-fit">
          Save Settings
        </Button>
      </div>
    </div>
  );
};

export default MarketingSettings;
