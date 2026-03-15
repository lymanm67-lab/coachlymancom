import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionProps } from "./SectionProps";
import { MessageSquare } from "lucide-react";

export function MessagingSection({ draft, updateSection }: SectionProps) {
  const m = draft.messaging;
  const update = (field: string, value: string) => updateSection("messaging", { ...m, [field]: value });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><MessageSquare className="w-5 h-5 text-primary" /> Offer & Messaging</CardTitle>
        <CardDescription>Define what you're promoting and how it should be positioned.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Offer Title *</Label>
            <Input value={m.offerTitle} onChange={e => update("offerTitle", e.target.value)} placeholder="e.g., DODD Compliance Scorecard" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Offer Type</Label>
            <Input value={m.offerType} onChange={e => update("offerType", e.target.value)} placeholder="e.g., Free assessment, Paid course, Book" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">Core Promise *</Label>
          <Input value={m.corePromise} onChange={e => update("corePromise", e.target.value)} placeholder="e.g., Know your compliance risk score in 5 minutes" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs">CTA *</Label>
          <Input value={m.cta} onChange={e => update("cta", e.target.value)} placeholder="e.g., Take the Free Scorecard, Book a Call" />
        </div>

        {draft.mode === "advanced" && (
          <>
            <div className="space-y-1.5">
              <Label className="text-xs">Offer Description</Label>
              <Textarea value={m.offerDescription} onChange={e => update("offerDescription", e.target.value)} placeholder="Describe the full offer in 2-3 sentences" rows={3} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Main Outcome</Label>
                <Input value={m.mainOutcome} onChange={e => update("mainOutcome", e.target.value)} placeholder="What will they achieve?" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Lead Magnet / Webinar Title</Label>
                <Input value={m.leadMagnetTitle} onChange={e => update("leadMagnetTitle", e.target.value)} placeholder="If applicable" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Pricing</Label>
                <Input value={m.pricing} onChange={e => update("pricing", e.target.value)} placeholder="e.g., Free, $47, $3,000" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Offer Deadline</Label>
                <Input value={m.offerDeadline} onChange={e => update("offerDeadline", e.target.value)} placeholder="e.g., Limited time, Evergreen" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Social Proof / Testimonials</Label>
              <Textarea value={m.socialProof} onChange={e => update("socialProof", e.target.value)} placeholder="Key testimonials, results, numbers..." rows={2} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">Landing Page URL</Label>
                <Input value={m.landingPageUrl} onChange={e => update("landingPageUrl", e.target.value)} placeholder="https://..." />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">Thank You Page URL</Label>
                <Input value={m.thankYouPageUrl} onChange={e => update("thankYouPageUrl", e.target.value)} placeholder="https://..." />
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
