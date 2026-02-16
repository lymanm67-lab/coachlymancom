import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Download, Copy, Check, Sparkles, Zap, Upload, RefreshCw, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GeneratedImage {
  image_url: string;
  description?: string;
  model: string;
  stored: boolean;
}

type Mode = "generate" | "edit";

interface ImageGeneratorProps {
  onSendToVideo?: (imageUrl: string) => void;
}

const ImageGenerator = ({ onSendToVideo }: ImageGeneratorProps) => {
  const [prompt, setPrompt] = useState("");
  const [quality, setQuality] = useState<"fast" | "high">("fast");
  const [mode, setMode] = useState<Mode>("generate");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GeneratedImage | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const generate = async () => {
    if (!prompt.trim()) return;
    if (mode === "edit" && !sourceImageUrl) {
      toast({ title: "Upload a source image first", variant: "destructive" });
      return;
    }
    setLoading(true);
    setResult(null);

    try {
      const body: any = { prompt: prompt.trim(), quality };
      if (mode === "edit" && sourceImageUrl) {
        body.source_image_url = sourceImageUrl;
      }

      const { data, error } = await supabase.functions.invoke("generate-image", { body });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      setResult(data);
      toast({ title: mode === "edit" ? "Image edited!" : "Image generated!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Upload to storage and get public URL
    const fileName = `edit-source-${crypto.randomUUID()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("ai-images").upload(fileName, file, {
      contentType: file.type,
    });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      return;
    }

    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);
    setSourceImageUrl(publicUrl.publicUrl);
    setSourcePreview(URL.createObjectURL(file));
    setMode("edit");
    toast({ title: "Source image uploaded" });
  };

  const useResultAsSource = () => {
    if (!result?.image_url) return;
    setSourceImageUrl(result.image_url);
    setSourcePreview(result.image_url);
    setMode("edit");
    setResult(null);
    setPrompt("");
    toast({ title: "Image loaded for refinement", description: "Describe your edits below." });
  };

  const copyUrl = () => {
    if (!result?.image_url) return;
    navigator.clipboard.writeText(result.image_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearSource = () => {
    setSourceImageUrl(null);
    setSourcePreview(null);
    setMode("generate");
    if (fileInputRef.current) fileInputRef.current.value = "";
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
          {/* Mode tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => { setMode("generate"); clearSource(); }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                mode === "generate"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 hover:bg-muted border-border"
              }`}
            >
              <Sparkles className="w-3 h-3" /> Generate
            </button>
            <button
              onClick={() => setMode("edit")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border transition-all ${
                mode === "edit"
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 hover:bg-muted border-border"
              }`}
            >
              <Upload className="w-3 h-3" /> Edit Image
            </button>
          </div>

          {/* Source image for edit mode */}
          {mode === "edit" && (
            <div className="space-y-2">
              {sourcePreview ? (
                <div className="relative rounded-lg overflow-hidden border bg-muted/30">
                  <img src={sourcePreview} alt="Source" className="w-full h-auto max-h-[200px] object-contain" />
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2"
                    onClick={clearSource}
                  >
                    Remove
                  </Button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Click to upload a source image</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileUpload}
              />
            </div>
          )}

          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={mode === "edit" ? "Describe the changes you want..." : "Describe the image you want to generate..."}
            onKeyDown={(e) => e.key === "Enter" && !loading && generate()}
          />

          {/* Quality toggle */}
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

          <Button onClick={generate} disabled={loading || !prompt.trim() || (mode === "edit" && !sourceImageUrl)} className="w-full">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : mode === "edit" ? <RefreshCw className="w-4 h-4 mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
            {loading ? (mode === "edit" ? "Editing..." : "Generating...") : mode === "edit" ? "Edit Image" : "Generate Image"}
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

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copyUrl}>
                {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                {copied ? "Copied" : "Copy URL"}
              </Button>
              <Button variant="outline" size="sm" asChild>
                <a href={result.image_url} download target="_blank" rel="noopener noreferrer">
                  <Download className="w-4 h-4 mr-1" /> Download
                </a>
              </Button>
              <Button variant="outline" size="sm" onClick={useResultAsSource}>
                <RefreshCw className="w-4 h-4 mr-1" /> Refine
              </Button>
              {onSendToVideo && (
                <Button variant="outline" size="sm" onClick={() => onSendToVideo(result.image_url)}>
                  <Video className="w-4 h-4 mr-1" /> Use for Video
                </Button>
              )}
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
