import { useState } from "react";
import { ArrowRight, Video, Sparkles, Wand2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PromptStepProps {
  prompt: string;
  setPrompt: (v: string) => void;
  onNext: () => void;
}

const QUICK_PROMPTS = [
  "Slow zoom in with gentle motion",
  "Cinematic pan with golden light",
  "Dramatic clouds drifting overhead",
  "Water ripples with sunset glow",
];

const PromptStep = ({ prompt, setPrompt, onNext }: PromptStepProps) => {
  const { toast } = useToast();
  const [scriptTopic, setScriptTopic] = useState("");
  const [scriptStyle, setScriptStyle] = useState("");
  const [scriptLoading, setScriptLoading] = useState(false);

  const generateScript = async () => {
    if (!scriptTopic.trim()) return;
    setScriptLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-script", {
        body: { topic: scriptTopic.trim(), style: scriptStyle.trim() || undefined },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      if (data?.script) {
        setPrompt(data.script);
        toast({ title: "Script generated!" });
      }
    } catch (err: any) {
      toast({ title: "Script generation failed", description: err.message, variant: "destructive" });
    } finally {
      setScriptLoading(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-2">
          <Video className="w-4 h-4" /> AI Video Creator
        </div>
        <h1 className="text-4xl md:text-5xl font-heading font-bold leading-tight">
          Turn any idea into a{" "}
          <span className="text-primary">cinematic video</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Describe what you want — motion, mood, camera movement — and we'll bring your image to life.
        </p>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="relative rounded-xl border-2 border-primary/20 bg-card shadow-lg overflow-hidden focus-within:border-primary/50 transition-colors">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Slow cinematic zoom in, golden light shimmering on water, clouds drifting gently across the sky..."
            className="border-0 bg-transparent text-base md:text-lg resize-none min-h-[140px] p-5 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60"
            rows={4}
          />
          <div className="flex items-center justify-between px-5 py-3 border-t bg-muted/30">
            <p className="text-xs text-muted-foreground">
              Tip: Be specific about camera movement, lighting, and mood
            </p>
            <Button onClick={onNext} disabled={!prompt.trim()} size="lg" className="gap-2 px-6">
              Continue <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {QUICK_PROMPTS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setPrompt(suggestion)}
              className="px-3 py-1.5 rounded-full text-xs border bg-card hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Sparkles className="w-3 h-3 inline mr-1" />
              {suggestion}
            </button>
          ))}
        </div>

        <div className="mt-6 rounded-xl border bg-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold">Generate Script with AI</h3>
          </div>
          <p className="text-xs text-muted-foreground">
            Describe your idea and AI will craft a cinematic video prompt for you.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <Input
              value={scriptTopic}
              onChange={(e) => setScriptTopic(e.target.value)}
              placeholder="Topic or idea (e.g. sunrise over mountains)"
              className="text-sm"
              onKeyDown={(e) => e.key === "Enter" && generateScript()}
            />
            <Input
              value={scriptStyle}
              onChange={(e) => setScriptStyle(e.target.value)}
              placeholder="Style (optional, e.g. dramatic, peaceful)"
              className="text-sm"
              onKeyDown={(e) => e.key === "Enter" && generateScript()}
            />
          </div>
          <Button onClick={generateScript} disabled={!scriptTopic.trim() || scriptLoading} size="sm" className="gap-2">
            {scriptLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            {scriptLoading ? "Generating..." : "Generate Script"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PromptStep;
