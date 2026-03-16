import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, X, Copy, Check, RefreshCw, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Props {
  subscriberId: string | null;
  onClose: () => void;
  onClaim: () => void;
}

const PLATFORMS = ["Instagram", "LinkedIn", "Facebook", "X (Twitter)", "TikTok"];
const TONES = ["Professional", "Conversational", "Inspirational", "Bold & Edgy", "Warm & Personal", "Authoritative"];
const HOOKS = [
  "Question Hook",
  "Bold Statement",
  "Story Opener",
  "Stat/Fact Lead",
  "Contrarian Take",
  "Problem-Solution",
];

export default function AICaptionGenerator({ subscriberId, onClose, onClaim }: Props) {
  const { toast } = useToast();
  const [platform, setPlatform] = useState("Instagram");
  const [tone, setTone] = useState("Professional");
  const [hookStyle, setHookStyle] = useState("Bold Statement");
  const [topic, setTopic] = useState("");
  const [audience, setAudience] = useState("");
  const [cta, setCta] = useState("");
  const [generating, setGenerating] = useState(false);
  const [captions, setCaptions] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast({ title: "Please enter a topic", variant: "destructive" });
      return;
    }
    setGenerating(true);
    setCaptions([]);

    try {
      const { data, error } = await supabase.functions.invoke("generate-captions", {
        body: { platform, tone, hookStyle, topic, audience, cta },
      });

      if (error) throw error;
      setCaptions(data?.captions || []);

      // Track claim
      if (subscriberId) {
        supabase.from("gift_shop_claims").insert({
          subscriber_id: subscriberId,
          gift_id: "ai_caption_generator",
          gift_title: "AI Caption Generator",
          category: "business",
        }).then(() => {});
      }
    } catch (err: any) {
      console.error("Caption generation error:", err);
      toast({ title: "Failed to generate captions. Please try again.", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const copyCaption = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
    toast({ title: "Caption copied to clipboard!" });
  };

  return (
    <div className="fixed inset-0 z-50 bg-foreground/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-card rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
      >
        <div className="sticky top-0 bg-card border-b border-border/50 p-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            <span className="font-display font-bold text-sm">AI Caption Generator</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 md:p-8 space-y-6">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold text-foreground mb-2">Generate Scroll-Stopping Captions</h2>
            <p className="text-sm text-muted-foreground">Fill in the details and let AI create captions tailored to your brand and audience.</p>
          </div>

          {/* Platform */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Platform</Label>
            <div className="flex flex-wrap gap-2">
              {PLATFORMS.map(p => (
                <button key={p} onClick={() => setPlatform(p)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${platform === p ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent/50"}`}>
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Tone */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Tone</Label>
            <div className="flex flex-wrap gap-2">
              {TONES.map(t => (
                <button key={t} onClick={() => setTone(t)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${tone === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent/50"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Hook Style */}
          <div>
            <Label className="text-sm font-medium mb-2 block">Hook Style</Label>
            <div className="flex flex-wrap gap-2">
              {HOOKS.map(h => (
                <button key={h} onClick={() => setHookStyle(h)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${hookStyle === h ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent/50"}`}>
                  {h}
                </button>
              ))}
            </div>
          </div>

          {/* Topic */}
          <div>
            <Label className="text-sm font-medium">Topic or Key Message</Label>
            <Textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Why most coaches undercharge and how to fix it" className="mt-1" rows={2} />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium">Target Audience (optional)</Label>
              <Input value={audience} onChange={e => setAudience(e.target.value)} placeholder="e.g. New coaches, agency owners" className="mt-1" />
            </div>
            <div>
              <Label className="text-sm font-medium">Call-to-Action (optional)</Label>
              <Input value={cta} onChange={e => setCta(e.target.value)} placeholder="e.g. DM me 'READY'" className="mt-1" />
            </div>
          </div>

          <Button variant="hero" size="lg" className="w-full text-base" onClick={handleGenerate} disabled={generating}>
            {generating ? (
              <>
                <RefreshCw className="mr-2 w-5 h-5 animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Sparkles className="mr-2 w-5 h-5" /> Generate 3 Captions
              </>
            )}
          </Button>

          {/* Results */}
          {captions.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <h3 className="font-display font-bold text-foreground">Your Captions</h3>
              {captions.map((caption, i) => (
                <Card key={i} className="group hover:border-accent/30 transition-all">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <Badge variant="outline" className="text-[10px] mb-2">Caption {i + 1} · {platform}</Badge>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{caption}</p>
                      </div>
                      <button
                        onClick={() => copyCaption(caption, i)}
                        className="text-muted-foreground hover:text-accent transition-colors shrink-0 mt-1"
                      >
                        {copiedIdx === i ? <Check className="w-4 h-4 text-accent" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex flex-wrap gap-3 justify-center pt-2">
                <Button variant="outline" onClick={handleGenerate} disabled={generating}>
                  <RefreshCw className="mr-2 w-4 h-4" /> Generate More
                </Button>
                <Button variant="hero" onClick={() => { onClaim(); onClose(); }}>
                  Done <ChevronRight className="ml-1 w-4 h-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
