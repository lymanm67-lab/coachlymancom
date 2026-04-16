import { useState } from "react";
import { Check, Copy, Download, ArrowLeft, Youtube, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ResultStepProps {
  videoUrl: string;
  prompt: string;
  onStartOver: () => void;
}

const ResultStep = ({ videoUrl, prompt, onStartOver }: ResultStepProps) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [ytUploading, setYtUploading] = useState(false);
  const [ytTitle, setYtTitle] = useState("");
  const [ytDescription, setYtDescription] = useState("");
  const [ytPlaylist, setYtPlaylist] = useState("");
  const [ytPrivacy, setYtPrivacy] = useState<"public" | "unlisted" | "private">("public");

  const copyUrl = () => {
    navigator.clipboard.writeText(videoUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const uploadToYouTube = async () => {
    setYtUploading(true);
    try {
      const { data, error } = await supabase.functions.invoke("upload-youtube", {
        body: {
          video_url: videoUrl,
          title: ytTitle || prompt.slice(0, 100) || "CoachLyman Video",
          description: ytDescription || prompt,
          tags: ["coachlyman", "coaching", "leadership"],
          playlist_key: ytPlaylist || undefined,
          privacy_status: ytPrivacy,
        },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      toast({ title: "Uploaded to YouTube!", description: `Video ID: ${data.video_id}` });
    } catch (err: any) {
      toast({ title: "YouTube upload failed", description: err.message, variant: "destructive" });
    } finally {
      setYtUploading(false);
    }
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium">
          <Check className="w-4 h-4" /> Video Ready
        </div>
        <h2 className="text-2xl md:text-3xl font-heading font-bold">Your video is ready</h2>
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="rounded-xl overflow-hidden border bg-card shadow-lg">
          <video src={videoUrl} controls autoPlay loop muted className="w-full h-auto max-h-[500px] bg-foreground/5" />
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-4">
          <Button onClick={copyUrl} variant="outline" className="gap-2">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? "Copied" : "Copy URL"}
          </Button>
          <Button variant="outline" className="gap-2" asChild>
            <a href={videoUrl} download target="_blank" rel="noopener noreferrer">
              <Download className="w-4 h-4" /> Download
            </a>
          </Button>
          <div className="flex-1" />
          <Button onClick={onStartOver} variant="outline" className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Create Another
          </Button>
        </div>

        {/* YouTube Upload Panel */}
        <div className="mt-6 rounded-xl border bg-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-500" />
            <h3 className="text-sm font-semibold">Publish to YouTube</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Title</label>
              <Input value={ytTitle} onChange={(e) => setYtTitle(e.target.value)} placeholder={prompt.slice(0, 60) || "Video title"} className="text-sm" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Playlist</label>
              <select value={ytPlaylist} onChange={(e) => setYtPlaylist(e.target.value)} className="w-full h-9 rounded-md border bg-background px-3 text-sm">
                <option value="">None</option>
                <option value="bglo">Black Greek Letter Organizations</option>
                <option value="sacred_greeks">Sacred Greeks Podcasts</option>
                <option value="dodd">DODD Compliance</option>
                <option value="personal_dev">Personal Development</option>
              </select>
            </div>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Description</label>
            <Textarea value={ytDescription} onChange={(e) => setYtDescription(e.target.value)} placeholder="Video description..." className="text-sm min-h-[60px]" rows={2} />
          </div>
          <div className="flex items-center gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Privacy</label>
              <select value={ytPrivacy} onChange={(e) => setYtPrivacy(e.target.value as any)} className="h-9 rounded-md border bg-background px-3 text-sm">
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>
            <div className="flex-1" />
            <Button onClick={uploadToYouTube} disabled={ytUploading} className="gap-2 bg-red-600 hover:bg-red-700 text-white">
              {ytUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Youtube className="w-4 h-4" />}
              {ytUploading ? "Uploading..." : "Upload to YouTube"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultStep;
