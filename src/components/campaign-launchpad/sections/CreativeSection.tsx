import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { AD_FORMATS } from "../types";
import { Palette } from "lucide-react";

export function CreativeSection({ draft, updateSection }: SectionProps) {
  const c = draft.creative;
  const update = (field: string, value: any) => updateSection("creative", { ...c, [field]: value });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base"><Palette className="w-5 h-5 text-primary" /> Creative Studio</CardTitle>
        <CardDescription>Define the ad assets you need before launch.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Ad Format *</Label>
            <Select value={c.adFormat} onValueChange={v => update("adFormat", v)}>
              <SelectTrigger><SelectValue placeholder="Select format" /></SelectTrigger>
              <SelectContent>
                {AD_FORMATS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Message Tone</Label>
            <Select value={c.messageTone} onValueChange={v => update("messageTone", v)}>
              <SelectTrigger><SelectValue placeholder="Select tone" /></SelectTrigger>
              <SelectContent>
                {["Direct Response", "Authority", "Empathetic", "Urgent", "Educational", "Conversational"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-2">
            <Switch checked={c.graphicNeeded} onCheckedChange={v => update("graphicNeeded", v)} />
            <Label className="text-xs">Need Graphic</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={c.videoNeeded} onCheckedChange={v => update("videoNeeded", v)} />
            <Label className="text-xs">Need Video</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={c.captionNeeded} onCheckedChange={v => update("captionNeeded", v)} />
            <Label className="text-xs">Need Caption</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch checked={c.ctaEndScreen} onCheckedChange={v => update("ctaEndScreen", v)} />
            <Label className="text-xs">CTA End Screen</Label>
          </div>
        </div>

        {draft.mode === "advanced" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-xs">Creative Versions</Label>
              <Input value={c.creativeVersions} onChange={e => update("creativeVersions", e.target.value)} placeholder="e.g., 3" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Brand Style</Label>
              <Input value={c.brandStyle} onChange={e => update("brandStyle", e.target.value)} placeholder="e.g., Professional, Bold, Minimal" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Image Ratio</Label>
              <Select value={c.imageRatio} onValueChange={v => update("imageRatio", v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["1:1", "4:5", "9:16", "16:9", "1.91:1"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {c.videoNeeded && (
              <>
                <div className="space-y-1.5">
                  <Label className="text-xs">Video Ratio</Label>
                  <Select value={c.videoRatio} onValueChange={v => update("videoRatio", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {["9:16", "1:1", "16:9", "4:5"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Video Length</Label>
                  <Input value={c.videoLength} onChange={e => update("videoLength", e.target.value)} placeholder="e.g., 30 seconds" />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs">Video Style</Label>
                  <Select value={c.videoStyle} onValueChange={v => update("videoStyle", v)}>
                    <SelectTrigger><SelectValue placeholder="Select style" /></SelectTrigger>
                    <SelectContent>
                      {["Talking Head", "Voiceover", "Stock Footage", "Mixed", "Screen Recording"].map(v => <SelectItem key={v} value={v}>{v}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
