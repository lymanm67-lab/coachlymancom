import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Video, Play, Download, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const VideoGeneratorPage = () => {
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [sourceImageUrl, setSourceImageUrl] = useState(searchParams.get("image") || "");
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const img = searchParams.get("image");
    if (img) setSourceImageUrl(img);
  }, [searchParams]);

  const generate = async () => {
    if (!prompt.trim() || !sourceImageUrl.trim()) return;
    setLoading(true);
    setVideoUrl(null);

    try {
      const { data, error } = await supabase.functions.invoke("generate-video", {
        body: { prompt: prompt.trim(), source_image_url: sourceImageUrl.trim() },
      });

      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);

      setVideoUrl(data.video_url);
      toast({ title: "Video generated!" });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const copyUrl = () => {
    if (!videoUrl) return;
    navigator.clipboard.writeText(videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Image to Video | CoachLyman</title>
        <meta name="description" content="Turn images into short AI-generated videos." />
      </Helmet>
      {isMobile && <Header />}

      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold mb-2">Image to Video</h1>
          <p className="text-muted-foreground">
            Animate a thumbnail or image into a short AI-generated video.
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="w-5 h-5" /> Video Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Source image preview */}
            {sourceImageUrl && (
              <div className="rounded-lg overflow-hidden border bg-muted/30">
                <img
                  src={sourceImageUrl}
                  alt="Source"
                  className="w-full h-auto object-contain max-h-[250px]"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium mb-1 block">Source Image URL</label>
              <Input
                value={sourceImageUrl}
                onChange={(e) => setSourceImageUrl(e.target.value)}
                placeholder="Paste an image URL or generate one first..."
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-1 block">Motion Prompt</label>
              <Input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the motion — e.g. 'Slow zoom in, clouds moving'"
                onKeyDown={(e) => e.key === "Enter" && !loading && generate()}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Generates a 5-second video from your image using Minimax via Replicate. Takes ~60–120 seconds.
            </p>

            <Button
              onClick={generate}
              disabled={loading || !prompt.trim() || !sourceImageUrl.trim()}
              className="w-full"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {loading ? "Generating Video (~1-2 min)..." : "Generate Video"}
            </Button>
          </CardContent>
        </Card>

        {videoUrl && (
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="rounded-lg overflow-hidden border bg-muted/30">
                <video
                  src={videoUrl}
                  controls
                  autoPlay
                  loop
                  muted
                  className="w-full h-auto max-h-[500px]"
                />
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={copyUrl}>
                  {copied ? <Check className="w-4 h-4 mr-1" /> : <Copy className="w-4 h-4 mr-1" />}
                  {copied ? "Copied" : "Copy URL"}
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <a href={videoUrl} download target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-1" /> Download
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default VideoGeneratorPage;
