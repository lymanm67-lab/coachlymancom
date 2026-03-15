import { useState, useCallback, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Loader2, Globe, Eye, BookOpen, ExternalLink, FileText, Mic, Zap } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function SyndicationQueue({ posts }: { posts: any[] }) {
  const queryClient = useQueryClient();
  const [postingToMastodon, setPostingToMastodon] = useState<string | null>(null);
  const [bulkSyndicating, setBulkSyndicating] = useState(false);
  const bulkSyncAbortRef = useRef(false);

  const published = posts.filter((p: any) => p.status === "published");
  const unsyndicated = published.filter((p: any) => {
    const platforms = (p.syndicated_to as string[]) || [];
    return platforms.length < 5;
  });

  const handlePostToMastodon = async (postId: string) => {
    setPostingToMastodon(postId);
    try {
      const { data, error } = await supabase.functions.invoke("post-to-mastodon", { body: { post_id: postId } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success("Posted to Mastodon!");
      queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] });
    } catch (err) {
      toast.error("Mastodon post failed: " + (err as Error).message);
    } finally {
      setPostingToMastodon(null);
    }
  };

  const copyForPlatform = (post: any, platform: string) => {
    const canonical = `https://www.coachlyman.com/blog/${post.slug}`;
    if (platform === "Medium" || platform === "Vocal") {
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
    } else if (platform === "LinkedIn") {
      const hashtags = (post.social_caption || "").match(/#\w+/g)?.slice(0, 5).join(" ") || "#Leadership #Coaching #FocusDriven";
      const excerpt = post.excerpt || post.seo_description || "";
      navigator.clipboard.writeText(`${post.title}\n\n${excerpt}\n\n${hashtags}\n\n👉 Read: ${canonical}`);
    } else if (platform === "Substack") {
      const lines = post.content.split("\n");
      let md = "";
      for (const line of lines) { if (!line.startsWith("# ")) md += line + "\n"; }
      md += `\n---\n*Originally published at [CoachLyman.com](${canonical})*`;
      navigator.clipboard.writeText(md);
    }
    toast.success(`Copied for ${platform}!`);
    const existing = (post.syndicated_to as string[]) || [];
    if (!existing.includes(platform)) {
      supabase.from("blog_posts").update({ syndicated_to: [...existing, platform] }).eq("id", post.id).then(() => queryClient.invalidateQueries({ queryKey: ["admin-blog-posts"] }));
    }
  };

  if (unsyndicated.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="py-12 text-center text-muted-foreground">
          <CheckCircle className="w-12 h-12 mx-auto mb-4 opacity-30" />
          <p>All published posts are fully syndicated! 🎉</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">{unsyndicated.length} posts need syndication</p>
      {unsyndicated.map((post: any) => {
        const platforms = (post.syndicated_to as string[]) || [];
        return (
          <Card key={post.id} className="border-2 hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <Badge variant="outline" className="text-xs">{post.category}</Badge>
                {platforms.map((p: string) => <Badge key={p} variant="secondary" className="text-xs"><CheckCircle className="w-3 h-3 mr-1" />{p}</Badge>)}
              </div>
              <CardTitle className="text-base">{post.title}</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex gap-2 flex-wrap">
                {!platforms.includes("Mastodon") && (
                  <Button size="sm" variant="outline" disabled={postingToMastodon === post.id} onClick={() => handlePostToMastodon(post.id)} className="border-accent text-accent">
                    {postingToMastodon === post.id ? <Loader2 className="w-3 h-3 mr-1 animate-spin" /> : <Globe className="w-3 h-3 mr-1" />} Mastodon
                  </Button>
                )}
                {!platforms.includes("Medium") && <Button size="sm" variant="outline" onClick={() => copyForPlatform(post, "Medium")}><BookOpen className="w-3 h-3 mr-1" /> Medium</Button>}
                {!platforms.includes("LinkedIn") && <Button size="sm" variant="outline" onClick={() => copyForPlatform(post, "LinkedIn")}><ExternalLink className="w-3 h-3 mr-1" /> LinkedIn</Button>}
                {!platforms.includes("Substack") && <Button size="sm" variant="outline" onClick={() => copyForPlatform(post, "Substack")}><FileText className="w-3 h-3 mr-1" /> Substack</Button>}
                {!platforms.includes("Vocal") && <Button size="sm" variant="outline" onClick={() => copyForPlatform(post, "Vocal")}><Mic className="w-3 h-3 mr-1" /> Vocal</Button>}
                <Button size="sm" variant="ghost" onClick={() => window.open(`/blog/${post.slug}`, "_blank")}><Eye className="w-3 h-3 mr-1" /> View</Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
