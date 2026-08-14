import { useState } from "react";
import { Loader2, Mic, Sparkles, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

/** Free built-in female voices (no voice cloning plan required). */
const FEMALE_VOICES = [
  { id: "shimmer", label: "Shimmer (warm announcer)" },
  { id: "nova", label: "Nova (bright and upbeat)" },
  { id: "coral", label: "Coral (friendly host)" },
  { id: "sage", label: "Sage (calm and steady)" },
];
const DEFAULT_VOICE = "shimmer";

interface AdDraft {
  id: string;
  name: string;
  length: string;
  goal: string;
  script: string;
}

const getFunctionErrorMessage = async (error: unknown): Promise<string> => {
  const fallback = error instanceof Error ? error.message : "Voice generation failed";
  const context = (error as { context?: Response } | null)?.context;
  if (!context || typeof context.clone !== "function") return fallback;

  try {
    const payload = (await context.clone().json()) as { error?: string; details?: string };
    if (payload.error) return payload.error;
    return payload.details || fallback;
  } catch {
    return fallback;
  }
};

const STARTER_ADS: AdDraft[] = [
  {
    id: "teaser",
    name: "Ad 1: 15 second teaser",
    length: "About 15 seconds",
    goal: "Quick promo to run before the episode or on social",
    script:
      "This is Doctor Lyman Montgomery. Most leaders do not burn out. They get burned up carrying what was never theirs to hold. On the From I CANT to I WILL Podcast, we trade excuses for execution. New episodes every week. Follow now, and bring a friend who needs the push.",
  },
  {
    id: "midroll",
    name: "Ad 2: 30 second mid roll",
    length: "About 30 seconds",
    goal: "Commercial break inside the episode",
    script:
      "Quick pause. If today is hitting close to home, you are exactly who this show was built for. I am Doctor Lyman Montgomery, and every week on the From I CANT to I WILL Podcast I sit down with leaders, founders, and faith driven builders who turned a hard no into a clear next step. You will get the framework, the language, and the first move you can make before the week is over. Subscribe wherever you listen, then grab the free resources at coach lyman dot com. Now, back to the conversation.",
  },
  {
    id: "book",
    name: "Ad 3: 60 second book pre order",
    length: "About 60 seconds",
    goal: "Drives pre orders for From I CANT to I WILL",
    script:
      "There is a sentence that quietly runs most lives. I cant. I cant start it. I cant lead it. I cant afford to try again. I spent years watching that one word cost good people their calling, their business, and their peace. So I wrote the book I needed. From I CANT to I WILL is coming November 2026, and it is not another motivation talk. It is a step by step path out of hesitation, built from real coaching with real leaders who had every reason to quit and chose to move anyway. You will learn how to name the fear, shrink the decision, and take the one action that changes the story. Pre order it today at coach lyman dot com slash pre order I will, and you will get early access resources before the book ships. This is Doctor Lyman Montgomery. Stop negotiating with I cant. Go say I will.",
  },
];

/** Generates podcast ads in the host's cloned voice and files them as commercial assets. */
export default function VoiceAdsPanel({ brandId }: { brandId?: string | null }) {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [voice, setVoice] = useState(DEFAULT_VOICE);
  const [ads, setAds] = useState<AdDraft[]>(STARTER_ADS);
  const [busy, setBusy] = useState<string | null>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const update = (id: string, script: string) =>
    setAds((prev) => prev.map((a) => (a.id === id ? { ...a, script } : a)));

  const generate = async (ad: AdDraft): Promise<boolean> => {
    setBusy(ad.id);
    try {
      const { data, error } = await supabase.functions.invoke("podcastos-voice-ad", {
        body: { script: ad.script, name: ad.name, voice, brand_id: brandId ?? null },
      });
      if (error) throw error;
      const path = (data as { asset?: { storage_path?: string } })?.asset?.storage_path;
      if (path) {
        const { data: signed } = await supabase.storage
          .from("podcastos-media")
          .createSignedUrl(path, 60 * 60);
        if (signed?.signedUrl) setPreviews((p) => ({ ...p, [ad.id]: signed.signedUrl }));
      }
      qc.invalidateQueries({ queryKey: ["pos-show-assets"] });
      toast({ title: "Ad recorded", description: `${ad.name} is now in your commercial library.` });
      return true;
    } catch (e) {
      toast({
        title: "Could not generate the ad",
        description: await getFunctionErrorMessage(e),
        variant: "destructive",
      });
      return false;
    } finally {
      setBusy(null);
    }
  };

  const generateAll = async () => {
    for (const ad of ads) {
      const succeeded = await generate(ad);
      if (!succeeded) break;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Mic className="h-4 w-4 text-primary" /> Podcast ads in your voice
        </CardTitle>
        <CardDescription>
          Three ready to run promos read by a free built-in female voice. Generated ads land in the commercial library so you can
          drop them into ad breaks or download them for social.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-2">
            <Label>Ad voice</Label>
            <select
              value={voice}
              onChange={(e) => setVoice(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            >
              {FEMALE_VOICES.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={generateAll} disabled={Boolean(busy)}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            Generate all three
          </Button>
        </div>

        {ads.map((ad) => (
          <div key={ad.id} className="space-y-2 rounded-lg border p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium">{ad.name}</p>
                <p className="text-xs text-muted-foreground">{ad.goal}</p>
              </div>
              <Badge variant="secondary">{ad.length}</Badge>
            </div>
            <Textarea
              value={ad.script}
              onChange={(e) => update(ad.id, e.target.value)}
              rows={5}
              className="text-sm"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" onClick={() => generate(ad)} disabled={Boolean(busy)}>
                {busy === ad.id ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Play className="mr-2 h-4 w-4" />
                )}
                Record this ad
              </Button>
              <span className="text-xs text-muted-foreground">{ad.script.length} characters</span>
            </div>
            {previews[ad.id] && <audio controls src={previews[ad.id]} className="w-full" />}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
