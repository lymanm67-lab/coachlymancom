import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Upload, Image as ImageIcon, Sparkles, Wand2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { Engine } from "./types";

interface SourceStepProps {
  prompt: string;
  engine: Engine;
  sourceImageUrl: string;
  setSourceImageUrl: (v: string) => void;
  sourcePreview: string | null;
  setSourcePreview: (v: string | null) => void;
  onBack: () => void;
  onNext: () => void;
}

const SourceStep = ({
  prompt, engine, sourceImageUrl, setSourceImageUrl, sourcePreview, setSourcePreview, onBack, onNext,
}: SourceStepProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sourceMethod, setSourceMethod] = React.useState<"upload" | "url" | "generate">("upload");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileName = `video-src-${crypto.randomUUID()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("ai-images").upload(fileName, file, { contentType: file.type });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      return;
    }
    const { data: publicUrl } = supabase.storage.from("ai-images").getPublicUrl(fileName);
    setSourceImageUrl(publicUrl.publicUrl);
    setSourcePreview(URL.createObjectURL(file));
    toast({ title: "Image uploaded" });
  };

  const handleUrlPaste = () => {
    if (sourceImageUrl.trim()) setSourcePreview(sourceImageUrl.trim());
  };

  const clearSource = () => {
    setSourceImageUrl("");
    setSourcePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-heading font-bold">
          {engine === "puter" ? "Source image (optional)" : "Choose your source image"}
        </h2>
        <p className="text-muted-foreground">
          {engine === "puter"
            ? "Puter uses text-to-video. You can skip this step or provide a reference image"
            : "This will be the starting frame of your video"}
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-muted/50 rounded-lg p-4 flex items-start gap-3">
        <Wand2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
        <div>
          <p className="text-xs text-muted-foreground font-medium">Motion prompt</p>
          <p className="text-sm">{prompt}</p>
        </div>
        <button onClick={onBack} className="ml-auto text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      <div className="max-w-2xl mx-auto space-y-4">
        <div className="flex gap-2 justify-center">
          {([
            { key: "upload" as const, label: "Upload", icon: Upload },
            { key: "url" as const, label: "Paste URL", icon: ImageIcon },
            { key: "generate" as const, label: "Generate with AI", icon: Sparkles },
          ]).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSourceMethod(key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                sourceMethod === key
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card hover:bg-muted border-border"
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {sourceMethod === "upload" && !sourcePreview && (
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-all"
          >
            <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
            <p className="text-sm font-medium">Click to upload an image</p>
            <p className="text-xs text-muted-foreground mt-1">JPG, PNG, WEBP up to 10MB</p>
          </div>
        )}

        {sourceMethod === "url" && !sourcePreview && (
          <div className="flex gap-2">
            <Input
              value={sourceImageUrl}
              onChange={(e) => setSourceImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="flex-1"
              onKeyDown={(e) => e.key === "Enter" && handleUrlPaste()}
            />
            <Button onClick={handleUrlPaste} disabled={!sourceImageUrl.trim()}>Load</Button>
          </div>
        )}

        {sourceMethod === "generate" && !sourcePreview && (
          <div className="text-center p-8 bg-muted/30 rounded-xl border">
            <Sparkles className="w-8 h-8 mx-auto mb-3 text-primary" />
            <p className="text-sm font-medium mb-2">Generate a source image first</p>
            <Button variant="outline" onClick={() => navigate("/image-generator")} className="gap-2">
              <ImageIcon className="w-4 h-4" /> Open Image Generator
            </Button>
          </div>
        )}

        <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />

        {sourcePreview && (
          <div className="relative rounded-xl overflow-hidden border bg-card shadow-md">
            <img src={sourcePreview} alt="Source" className="w-full h-auto object-contain max-h-[350px]" />
            <button
              onClick={clearSource}
              className="absolute top-3 right-3 bg-foreground/80 text-background rounded-full p-1.5 hover:bg-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex justify-between pt-2">
          <Button variant="outline" onClick={onBack} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <Button
            onClick={onNext}
            disabled={(!sourcePreview && engine !== "puter") || !prompt.trim()}
            size="lg"
            className="gap-2 px-8"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

import React from "react";
export default SourceStep;
