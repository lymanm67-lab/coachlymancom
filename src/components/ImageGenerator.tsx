import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Download, Copy, Check, Sparkles, Zap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GeneratedImage {
  image_url: string;
  description?: string;
  model: string;
  stored: boolean;
}

const ImageGenerator = () => {
  const [prompt, setPrompt] = useState("");
  const [quality, setQuality] = useState<"fast" | "high">("fast");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-image", {
        body: { prompt: prompt.trim(), quality },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      setResult(data);
      toast({ title: "Image generated!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyUrl = () => {
    if (!result?.image_url) return;
    navigator.clipboard.writeText(result.image_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5" /> AI Image Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the image you want to generate..."
            onKeyDown={(e) => e.key === "Enter" && !loading && generate()}
          />

          <div className="flex gap-2">
            <button
              onClick={() => setQuality("fast")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                quality === "fast"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 hover:bg-muted border-border"
              }`}
            >
              <Zap className="w-3 h-3" /> Fast
            </button>
            <button
              onClick={() => setQuality("high")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                quality === "high"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 hover:bg-muted border-border"
              }`}
            >
              <Sparkles className="w-3 h-3" /> High Quality
            </button>
          </div>

          <p className="text-xs text-muted-foreground">
            {quality === "fast"
              ? "Uses Gemini Flash — fast generation, good quality."
              : "Uses Gemini Pro — slower but higher fidelity and detail."}
          </p>

          <Button onClick={generate} disabled={loading || !prompt.trim()} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {loading ? "Generating..." : "Generate Image"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="rounded-lg overflow-hidden border bg-muted/30">
              <img
                src={result.image_url}
                alt={prompt}
                className="w-full h-auto object-contain max-h-[500px]"
                onError={(e) => {
                  (e.target as HTMLImageElement).alt = "Image failed to load";
                }}
              />
            </div>

            {result.description && (
              <p className="text-sm text-muted-foreground">{result.description}</p>
            )}

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={copyUrl}>
                {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied" : "Copy URL"}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={result.image_url} download target="_blank" rel="noopener noreferrer">
                  <Download className="w-4 h-4 mr-1" /> Download
                </a>
              </Button>
              <span className="text-xs text-muted-foreground self-center ml-auto">
                {result.model === "google/gemini-3-pro-image-preview" ? "Pro" : "Flash"} · {result.stored ? "Stored" : "Temporary"}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ImageGenerator;
