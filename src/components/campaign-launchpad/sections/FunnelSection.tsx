import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SectionProps } from "./SectionProps";
import { Link2, AlertTriangle } from "lucide-react";

export function FunnelSection({ draft, updateSection }: SectionProps) {
  const f = draft.funnel;
  const update = (field: string, value: any) => updateSection("funnel", { ...f, [field]: value });

  const warnings: string[] = [];
  if (!f.funnelUrl) warnings.push("No funnel URL set");
  if (!f.thankYouPageUrl) warnings.push("No thank you page URL");
  if (!f.followUpActive) warnings.push("Follow-up sequence not active");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Link2 className="w-5 h-5 text-primary" /> Funnel Connection</CardTitle>
        <CardDescription>Make sure the ad connects to a working conversion system.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Funnel flow visual */}
        <div className="flex items-center gap-1 overflow-x-auto pb-2 text-[10px] font-medium text-muted-foreground">
          {["Ad", "→", "Landing Page", "→", "Thank You", "→", "Email Follow-Up", "→", "Booking / Offer", "→", "Conversion"].map((step, i) => (
            <span key={i} className={step === "→" ? "text-muted-foreground/40" : "px-2 py-1 rounded bg-muted/50 shrink-0"}>{step}</span>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Funnel URL *</Label>
            <Input value={f.funnelUrl} onChange={e => update("funnelUrl", e.target.value)} placeholder="https://..." />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Thank You Page URL</Label>
            <Input value={f.thankYouPageUrl} onChange={e => update("thankYouPageUrl", e.target.value)} placeholder="https://..." />
          </div>
        </div>

        {draft.mode === "advanced" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">CRM Destination</Label>
              <Input value={f.crmDestination} onChange={e => update("crmDestination", e.target.value)} placeholder="e.g., HubSpot, GoHighLevel" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Calendar Integration</Label>
              <Input value={f.calendarIntegration} onChange={e => update("calendarIntegration", e.target.value)} placeholder="e.g., Calendly" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email Platform</Label>
              <Input value={f.emailPlatform} onChange={e => update("emailPlatform", e.target.value)} placeholder="e.g., Resend, ConvertKit" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">SMS Platform</Label>
              <Input value={f.smsPlatform} onChange={e => update("smsPlatform", e.target.value)} placeholder="e.g., Twilio" />
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Switch checked={f.automationActive} onCheckedChange={v => update("automationActive", v)} />
            <Label className="text-xs">Automation Active</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={f.followUpActive} onCheckedChange={v => update("followUpActive", v)} />
            <Label className="text-xs">Follow-Up Sequence Active</Label>
          </div>
        </div>

        {warnings.length > 0 && (
          <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20 space-y-1">
            {warnings.map((w, i) => (
              <p key={i} className="text-xs text-destructive flex items-center gap-1.5">
                <AlertTriangle className="w-3 h-3" /> {w}
              </p>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
