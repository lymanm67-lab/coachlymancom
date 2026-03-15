import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SectionProps } from "./SectionProps";
import { BarChart3, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

export function TrackingSection({ draft, updateSection }: SectionProps) {
  const t = draft.tracking;
  const update = (field: string, value: any) => updateSection("tracking", { ...t, [field]: value });

  const checks = [
    { label: "Meta Pixel Installed", field: "metaPixelInstalled", value: t.metaPixelInstalled, critical: true },
    { label: "Conversions API Active", field: "conversionsApiActive", value: t.conversionsApiActive, critical: false },
    { label: "Google Tag Installed", field: "googleTagInstalled", value: t.googleTagInstalled, critical: true },
    { label: "LinkedIn Insight Tag", field: "linkedinInsightTag", value: t.linkedinInsightTag, critical: false },
    { label: "CRM Integration Complete", field: "crmIntegrationComplete", value: t.crmIntegrationComplete, critical: false },
    { label: "Booking Tracking Complete", field: "bookingTrackingComplete", value: t.bookingTrackingComplete, critical: false },
    { label: "Revenue Tracking Active", field: "revenueTrackingActive", value: t.revenueTrackingActive, critical: false },
  ];

  const readyCount = checks.filter(c => c.value).length;
  const status = readyCount === checks.length ? "Ready" : readyCount > 3 ? "Incomplete" : "Missing Critical Setup";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><BarChart3 className="w-5 h-5 text-primary" /> Tracking Setup</CardTitle>
        <CardDescription>Make sure performance can actually be measured.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          status === "Ready" ? "bg-primary/10 text-primary" : status === "Incomplete" ? "bg-yellow-500/10 text-yellow-600" : "bg-destructive/10 text-destructive"
        }`}>
          {status === "Ready" ? <CheckCircle className="w-3 h-3" /> : status === "Incomplete" ? <AlertTriangle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
          {status} — {readyCount}/{checks.length} configured
        </div>

        <div className="space-y-2">
          {checks.map(c => (
            <div key={c.field} className="flex items-center justify-between p-2 rounded-lg border">
              <div className="flex items-center gap-2">
                {c.value ? <CheckCircle className="w-4 h-4 text-primary" /> : <XCircle className="w-4 h-4 text-muted-foreground/40" />}
                <Label className="text-xs">{c.label} {c.critical && <span className="text-destructive">*</span>}</Label>
              </div>
              <Switch checked={c.value} onCheckedChange={v => update(c.field, v)} />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Conversion Event Name</Label>
            <Input value={t.conversionEventName} onChange={e => update("conversionEventName", e.target.value)} placeholder="e.g., Lead, Purchase" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">UTM Source</Label>
            <Input value={t.utmSource} onChange={e => update("utmSource", e.target.value)} placeholder="e.g., meta, google" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">UTM Medium</Label>
            <Input value={t.utmMedium} onChange={e => update("utmMedium", e.target.value)} placeholder="e.g., paid, cpc" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">UTM Campaign</Label>
            <Input value={t.utmCampaign} onChange={e => update("utmCampaign", e.target.value)} placeholder="e.g., dodd-scorecard-spring" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
