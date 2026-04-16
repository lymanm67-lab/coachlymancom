import { Play, Download, Copy, ExternalLink, Trash2, Film, Video, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { VideoFile } from "./types";

interface VideoGalleryProps {
  videos: VideoFile[];
  loading: boolean;
  onRefresh: () => void;
  onDelete: (name: string) => void;
}

const VideoGallery = ({ videos, loading, onRefresh, onDelete }: VideoGalleryProps) => {
  const { toast } = useToast();

  return (
    <div className="mt-16 border-t pt-10">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-heading font-bold">Your Videos</h2>
          <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-full">{videos.length}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Refresh"}
        </Button>
      </div>

      {loading && videos.length === 0 ? (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          <Loader2 className="w-5 h-5 animate-spin mr-2" /> Loading videos...
        </div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Video className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p className="text-sm">No videos yet. Create your first one above!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((v) => (
            <div key={v.name} className="group rounded-xl border bg-card overflow-hidden hover:shadow-md transition-shadow">
              <div className="relative aspect-video bg-foreground/5">
                <video
                  src={v.url}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="w-full h-full object-cover"
                  onMouseEnter={(e) => (e.target as HTMLVideoElement).play()}
                  onMouseLeave={(e) => { const el = e.target as HTMLVideoElement; el.pause(); el.currentTime = 0; }}
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="w-10 h-10 rounded-full bg-primary/80 flex items-center justify-center">
                    <Play className="w-4 h-4 text-primary-foreground ml-0.5" />
                  </div>
                </div>
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {v.created_at ? new Date(v.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Unknown date"}
                  </p>
                  {v.name.includes("-luma-") && <span className="text-[10px] font-medium bg-primary/10 text-primary px-1.5 py-0.5 rounded-full">Luma</span>}
                  {v.name.includes("-minimax-") && <span className="text-[10px] font-medium bg-accent/50 text-accent-foreground px-1.5 py-0.5 rounded-full">Minimax</span>}
                  {v.name.includes("shotstack-") && <span className="text-[10px] font-medium bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">Shotstack</span>}
                  {v.name.includes("-puter-") && <span className="text-[10px] font-medium bg-secondary/30 text-secondary-foreground px-1.5 py-0.5 rounded-full">Puter</span>}
                </div>
                <div className="flex gap-1.5">
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 flex-1" asChild>
                    <a href={v.url} download target="_blank" rel="noopener noreferrer">
                      <Download className="w-3 h-3" /> Download
                    </a>
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => { navigator.clipboard.writeText(v.url); toast({ title: "URL copied" }); }}>
                    <Copy className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
                    <a href={v.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="w-3 h-3" /></a>
                  </Button>
                  <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 text-destructive hover:text-destructive" onClick={() => onDelete(v.name)}>
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VideoGallery;
