import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CheckCircle, Clock, AlertCircle, Loader2, Eye, Trash2, Share2, Globe, ImageIcon, ChevronDown, Zap, Sparkles, BookOpen, ExternalLink, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { SEOAnalysisPanel } from "./SEOAnalysisPanel";
import { ContentGrader } from "./ContentGrader";

interface PostCardProps {
  post: any;
  allPosts: any[];
  mode: "draft" | "published";
  thumbnailScore?: any;
  regeneratingPostId: string | null;
  postingToMastodon: string | null;
  scriptLoading: boolean;
  scriptFromPostId: string | null;
  onPublish: (id: string) => void;
  onDelete: (id: string) => void;
  onRegenerateThumbnail: (id: string, quality: "fast" | "high") => void;
  onPostToMastodon: (id: string) => void;
  onGenerateScript: (mode: "blog_to_script", postId: string) => void;
}

const statusIcon = (status: string) => {
  switch (status) {
    case "published": return <CheckCircle className="w-4 h-4 text-emerald-600" />;
    case "draft": return <Clock className="w-4 h-4 text-amber-500" />;
    case "failed": return <AlertCircle className="w-4 h-4 text-destructive" />;
    case "processing": return <Loader2 className="w-4 h-4 text-primary animate-spin" />;
    default: return <Clock className="w-4 h-4 text-muted-foreground" />;
  }
};

const nicheColor = (category: string) => {
  switch (category) {
    case "Sacred Greeks": return "border-l-4 border-l-primary";
    case "Focused Driven Compliance": return "border-l-4 border-l-secondary";
    case "Focused Driven Lifestyle Coaching": return "border-l-4 border-l-accent";
    case "Faith & Identity": return "border-l-4 border-l-primary/60";
    case "Personal Growth": return "border-l-4 border-l-emerald-500";
    case "Focus & Productivity": return "border-l-4 border-l-blue-500";
    default: return "border-l-4 border-l-muted-foreground/30";
  }
};

const nicheBadgeClass = (category: string) => {
  switch (category) {
    case "Sacred Greeks": return "bg-primary/15 text-primary border-primary/30";
    case "Focused Driven Compliance": return "bg-secondary/15 text-secondary border-secondary/30";
    case "Focused Driven Lifestyle Coaching": return "bg-accent/15 text-accent border-accent/30";
    case "Faith & Identity": return "bg-primary/10 text-primary/80 border-primary/20";
    case "Personal Growth": return "bg-emerald-500/15 text-emerald-700 border-emerald-500/30";
    case "Focus & Productivity": return "bg-blue-500/15 text-blue-700 border-blue-500/30";
    default: return "";
  }
};

export function PostCard({
  post, allPosts, mode, thumbnailScore, regeneratingPostId, postingToMastodon,
  scriptLoading, scriptFromPostId, onPublish, onDelete, onRegenerateThumbnail,
  onPostToMastodon, onGenerateScript,
}: PostCardProps) {
  const queryClient = useQueryClient();

  const copyForMedium = () => {
    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
    const lines = post.content.split("\n");
    let html = "";
    for (const line of lines) {
      if (line.startsWith("# ")) continue;
      if (line.startsWith("### ")) html += `<h3>${line.slice(4)}</h3>`;
      else if (line.startsWith("## ")) html += `<h2>${line.slice(3)}</h2>`;
      else if (line.startsWith("- ")) html += `<li>${line.slice(2)}</li>`;
      else if (line.trim() === "") html += "";
      else html += `<p>${line}</p>`;
    }
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    html += `<p><em>Originally published at <a href="${canonical}">CoachLyman.com</a></em></p>`;
    const blob = new Blob([html], { type: "text/html" });
    const textBlob = new Blob([post.content], { type: "text/plain" });
    navigator.clipboard.write([new ClipboardItem({ "text/html": blob, "text/plain": textBlob })]);
    toast.success("Copied for Medium!");
    const existing = (post.syndicated_to as string[]) || [];
    if (!existing.includes("Medium")) {
      supabase.from("blog_posts").update({ syndicated_to: [...existing, "Medium"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
    }
  };

  const copyForLinkedIn = () => {
    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
    const hashtags = (post.social_caption || "").match(/#\w+/g)?.slice(0, 5).join(" ") || "#Leadership #Coaching #FocusDriven";
    const excerpt = post.excerpt || post.seo_description || "";
    const linkedInText = `${post.title}\n\n${excerpt}\n\n${hashtags}\n\n👉 Read the full article: ${canonical}`;
    navigator.clipboard.writeText(linkedInText);
    toast.success("Copied for LinkedIn!");
    const existing = (post.syndicated_to as string[]) || [];
    if (!existing.includes("LinkedIn")) {
      supabase.from("blog_posts").update({ syndicated_to: [...existing, "LinkedIn"] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
    }
  };

  return (
    <Card className={`border-2 ${nicheColor(post.category)} hover:shadow-md transition-shadow`}>
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          {statusIcon(post.status)}
          <Badge variant="outline" className={`text-xs ${nicheBadgeClass(post.category)}`}>{post.category}</Badge>
          {post.auto_publish && <Badge variant="outline" className="text-xs">Auto-published</Badge>}
          {typeof post.virality_score === "number" && (
            <Badge variant={post.virality_score >= 80 ? "default" : post.virality_score >= 60 ? "secondary" : "outline"} className="text-xs">
              <Zap className="w-3 h-3 mr-1" />{post.virality_score}/100
            </Badge>
          )}
          {mode === "published" && ((post.syndicated_to as string[]) || []).map((platform: string) => (
            <Badge key={platform} variant="outline" className="text-xs">
              <Share2 className="w-3 h-3 mr-1" />{platform}
            </Badge>
          ))}
          {thumbnailScore && (
            <Badge variant="outline" className={`text-xs font-bold ${
              thumbnailScore.score >= 80 ? "border-emerald-500 text-emerald-600" :
              thumbnailScore.score >= 60 ? "border-amber-500 text-amber-600" : "border-destructive text-destructive"
            }`}>
              <ImageIcon className="w-3 h-3 mr-1" />{thumbnailScore.grade} ({thumbnailScore.score})
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">{post.title}</CardTitle>
        <CardDescription>
          {mode === "draft" ? `Created ${new Date(post.created_at).toLocaleDateString()}` : `Published ${post.published_at ? new Date(post.published_at).toLocaleDateString() : ""}`}
          {post.word_count ? ` · ${post.word_count} words` : ""}
        </CardDescription>
      </CardHeader>

      {thumbnailScore && (
        <CardContent className="pt-0">
          <div className="p-3 bg-muted/50 rounded-lg text-sm space-y-1">
            <div className="flex items-center gap-2"><span className="font-medium text-emerald-600">✓</span><span>{thumbnailScore.strengths}</span></div>
            <div className="flex items-center gap-2"><span className="font-medium text-destructive">✗</span><span>{thumbnailScore.weaknesses}</span></div>
            <div className="flex items-center gap-2"><span className="font-medium text-accent">💡</span><span>{thumbnailScore.suggestion}</span></div>
          </div>
        </CardContent>
      )}

      <CardContent className={thumbnailScore ? "" : "pt-0"}>
        {post.excerpt && <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{post.excerpt}</p>}
        <div className="flex gap-2 flex-wrap">
          {post.image_url && <img src={post.image_url} alt="" className="w-16 h-10 object-cover rounded border" />}
          {mode === "draft" && (
            <>
              <Button size="sm" onClick={() => onPublish(post.id)}>
                <CheckCircle className="w-4 h-4 mr-1" /> Publish
              </Button>
              <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
                <Eye className="w-4 h-4 mr-1" /> Preview
              </Button>
              <Button size="sm" variant="destructive" onClick={() => onDelete(post.id)}>
                <Trash2 className="w-4 h-4 mr-1" /> Delete
              </Button>
            </>
          )}
          {mode === "published" && (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="sm" variant="outline" disabled={regeneratingPostId === post.id}>
                    {regeneratingPostId === post.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <ImageIcon className="w-4 h-4 mr-1" />}
                    Regen Thumb <ChevronDown className="w-3 h-3 ml-1" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => onRegenerateThumbnail(post.id, "fast")}><Zap className="w-4 h-4 mr-2" /> Fast</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onRegenerateThumbnail(post.id, "high")}><Sparkles className="w-4 h-4 mr-2" /> High Quality</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}>
                <Eye className="w-4 h-4 mr-1" /> View
              </Button>
              <Button size="sm" variant="outline" disabled={postingToMastodon === post.id} onClick={() => onPostToMastodon(post.id)}>
                {postingToMastodon === post.id ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Globe className="w-4 h-4 mr-1" />}
                Mastodon
              </Button>
              <Button size="sm" variant="outline" onClick={copyForMedium}>
                <BookOpen className="w-4 h-4 mr-1" /> Medium
              </Button>
              <Button size="sm" variant="outline" onClick={copyForLinkedIn}>
                <ExternalLink className="w-4 h-4 mr-1" /> LinkedIn
              </Button>
              <Button size="sm" variant="outline" disabled={scriptLoading && scriptFromPostId === post.id}
                onClick={() => onGenerateScript("blog_to_script", post.id)}>
                {scriptLoading && scriptFromPostId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Video className="w-3 h-3 mr-1" />}
                Script
              </Button>
            </>
          )}
        </div>
        {/* Inline SEO & Grader */}
        <div className="flex gap-2 mt-2 flex-wrap">
          <SEOAnalysisPanel post={post} allPosts={allPosts} />
          <ContentGrader post={post} />
        </div>
      </CardContent>
    </Card>
  );
}
