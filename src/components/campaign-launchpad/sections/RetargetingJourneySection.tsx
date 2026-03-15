import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SectionProps } from "./SectionProps";
import { RotateCcw, Plus, Sparkles, Loader2, ArrowDown, Target, Eye, Clock, MessageSquare, Image } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RetargetingStage {
  id: string;
  triggerBehavior: string;
  stageName: string;
  adType: string;
  messageAngle: string;
  cta: string;
  timing: string;
  creativeFormat: string;
  priority: number;
  notes: string;
}

const DEFAULT_STAGES: Omit<RetargetingStage, "id">[] = [
  { triggerBehavior: "Visited landing page but did not convert", stageName: "Page Visitor", adType: "Reminder Ad", messageAngle: "Revisit the offer with social proof", cta: "See What You're Missing", timing: "1-3 days after visit", creativeFormat: "Testimonial Image", priority: 1, notes: "" },
  { triggerBehavior: "Watched video but did not click", stageName: "Video Viewer", adType: "Carousel Ad", messageAngle: "Expand on key benefits from the video", cta: "Learn More", timing: "2-5 days after view", creativeFormat: "Carousel with key points", priority: 2, notes: "" },
  { triggerBehavior: "Opted in but did not book a call", stageName: "Lead - No Book", adType: "Direct Response", messageAngle: "Urgency + limited availability", cta: "Book Your Free Strategy Call", timing: "3-7 days after opt-in", creativeFormat: "Talking Head Video", priority: 3, notes: "" },
  { triggerBehavior: "Registered but did not attend", stageName: "No-Show", adType: "Replay/Reschedule Ad", messageAngle: "Replay available + FOMO", cta: "Watch the Replay", timing: "1-2 days after event", creativeFormat: "Urgency Graphic", priority: 4, notes: "" },
  { triggerBehavior: "Booked call but did not buy", stageName: "Call - No Close", adType: "Objection Handler", messageAngle: "Address common objections + case study", cta: "See How [Client] Got Results", timing: "3-10 days after call", creativeFormat: "Case Study Video", priority: 5, notes: "" },
  { triggerBehavior: "Engaged but did not take final action", stageName: "Warm Engager", adType: "Final Push Ad", messageAngle: "Scarcity + transformation promise", cta: "Last Chance to Join", timing: "7-14 days", creativeFormat: "Before/After Graphic", priority: 6, notes: "" },
];

const AD_TYPES = [
  "Reminder Ad", "Carousel Ad", "Direct Response", "Replay/Reschedule Ad",
  "Objection Handler", "Final Push Ad", "Testimonial Ad", "Case Study Ad",
  "Retargeting Video", "Lead Form Ad",
];

const CREATIVE_FORMATS = [
  "Testimonial Image", "Carousel with key points", "Talking Head Video",
  "Urgency Graphic", "Case Study Video", "Before/After Graphic",
  "Quote Card", "Short-form Reel", "Lead Magnet Preview",
];

export function RetargetingJourneySection({ draft }: SectionProps) {
  const [stages, setStages] = useState<RetargetingStage[]>(() => {
    const stored = localStorage.getItem(`retargeting-${draft.id}`);
    if (stored) return JSON.parse(stored);
    return DEFAULT_STAGES.map(s => ({ ...s, id: crypto.randomUUID() }));
  });
  const [generatingAI, setGeneratingAI] = useState(false);

  const save = (updated: RetargetingStage[]) => {
    setStages(updated);
    localStorage.setItem(`retargeting-${draft.id}`, JSON.stringify(updated));
  };

  const updateStage = (id: string, field: keyof RetargetingStage, value: any) => {
    save(stages.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const addStage = () => {
    save([...stages, {
      id: crypto.randomUUID(),
      triggerBehavior: "", stageName: "", adType: "", messageAngle: "",
      cta: "", timing: "", creativeFormat: "", priority: stages.length + 1, notes: "",
    }]);
  };

  const removeStage = (id: string) => save(stages.filter(s => s.id !== id));

  const generateAIJourney = async () => {
    setGeneratingAI(true);
    try {
      const prompt = `Create a customized retargeting journey for this campaign. Return a JSON array of 6 retargeting stages.

CAMPAIGN: ${draft.strategy.campaignName || "Untitled"}
PLATFORM: ${draft.strategy.platformChoice || "Meta Ads"}
OFFER: ${draft.messaging.offerTitle || "Not specified"}
OBJECTIVE: ${draft.strategy.objective || "Lead Generation"}
AUDIENCE: ${draft.audience.primaryAudience || "Not specified"}
FUNNEL: ${draft.messaging.landingPageUrl || "Landing page"} → ${draft.funnel.thankYouPageUrl || "Thank you page"}

Each stage: { triggerBehavior, stageName, adType, messageAngle, cta, timing, creativeFormat, priority (1-6), notes }

Make recommendations specific to the offer and audience. Return ONLY the JSON array.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "[]";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const newStages: RetargetingStage[] = parsed.map((p: any) => ({
          id: crypto.randomUUID(), ...p,
        }));
        save(newStages);
        toast.success("AI retargeting journey generated!");
      }
    } catch (err) {
      toast.error("Generation failed: " + (err as Error).message);
    } finally {
      setGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <RotateCcw className="w-5 h-5 text-primary" /> Retargeting Journey Builder
          </CardTitle>
          <CardDescription>
            Plan follow-up ads for warm audiences based on their behavior in your funnel.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="text-xs gap-1" onClick={generateAIJourney} disabled={generatingAI}>
              {generatingAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              AI Generate Custom Journey
            </Button>
            <Button variant="ghost" size="sm" className="text-xs gap-1" onClick={() => save(DEFAULT_STAGES.map(s => ({ ...s, id: crypto.randomUUID() })))}>
              Reset to Default
            </Button>
          </div>

          {/* Journey stages */}
          <div className="space-y-1">
            {stages.map((stage, idx) => (
              <div key={stage.id}>
                <Card className={`border ${idx === 0 ? "border-primary/30" : "border-border"}`}>
                  <CardContent className="pt-3 pb-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] h-5">Stage {idx + 1}</Badge>
                        <span className="text-xs font-semibold">{stage.stageName || "Unnamed Stage"}</span>
                      </div>
                      <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-muted-foreground" onClick={() => removeStage(stage.id)}>×</Button>
                    </div>

                    {/* Trigger */}
                    <div className="p-2 rounded bg-amber-500/5 border border-amber-500/20">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Target className="w-3 h-3 text-amber-600" />
                        <Label className="text-[10px] font-medium text-amber-700">Trigger Behavior</Label>
                      </div>
                      <Input
                        value={stage.triggerBehavior}
                        onChange={e => updateStage(stage.id, "triggerBehavior", e.target.value)}
                        className="h-7 text-xs"
                        placeholder="e.g., Visited landing page but did not convert"
                      />
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      <div className="space-y-0.5">
                        <Label className="text-[10px] flex items-center gap-1"><Eye className="w-3 h-3" /> Ad Type</Label>
                        <Select value={stage.adType} onValueChange={v => updateStage(stage.id, "adType", v)}>
                          <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                          <SelectContent>
                            {AD_TYPES.map(t => <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-[10px] flex items-center gap-1"><Clock className="w-3 h-3" /> Timing</Label>
                        <Input value={stage.timing} onChange={e => updateStage(stage.id, "timing", e.target.value)} className="h-7 text-xs" placeholder="1-3 days" />
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-[10px] flex items-center gap-1"><Image className="w-3 h-3" /> Creative</Label>
                        <Select value={stage.creativeFormat} onValueChange={v => updateStage(stage.id, "creativeFormat", v)}>
                          <SelectTrigger className="h-7 text-xs"><SelectValue placeholder="Select..." /></SelectTrigger>
                          <SelectContent>
                            {CREATIVE_FORMATS.map(f => <SelectItem key={f} value={f} className="text-xs">{f}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-0.5">
                        <Label className="text-[10px] flex items-center gap-1"><MessageSquare className="w-3 h-3" /> Message Angle</Label>
                        <Input value={stage.messageAngle} onChange={e => updateStage(stage.id, "messageAngle", e.target.value)} className="h-7 text-xs" placeholder="Angle..." />
                      </div>
                      <div className="space-y-0.5">
                        <Label className="text-[10px]">CTA</Label>
                        <Input value={stage.cta} onChange={e => updateStage(stage.id, "cta", e.target.value)} className="h-7 text-xs" placeholder="Call to action..." />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {idx < stages.length - 1 && (
                  <div className="flex justify-center py-0.5">
                    <ArrowDown className="w-4 h-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <Button variant="outline" size="sm" onClick={addStage} className="w-full text-xs gap-1">
            <Plus className="w-3 h-3" /> Add Stage
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
