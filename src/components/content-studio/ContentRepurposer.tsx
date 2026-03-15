import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RefreshCw, Copy, Check, Sparkles, Loader2, Mail, MessageSquare, Video, Image, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RepurposeOutput {
  type: string;
  title: string;
  content: string;
  icon: typeof Mail;
}

export function ContentRepurposer({ posts }: { posts: any[] }) {
  const [selectedPostId, setSelectedPostId] = useState("");
  const [outputs, setOutputs] = useState<RepurposeOutput[]>([]);
  const [generating, setGenerating] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const publishedPosts = posts.filter(p => p.status === "published");
  const selectedPost = posts.find(p => p.id === selectedPostId);

  const repurpose = async () => {
    if (!selectedPost) {
      toast.error("Select a post first");
      return;
    }
    setGenerating(true);
    setOutputs([]);
    try {
      const prompt = `Repurpose this blog post into 4 different content formats. Return a JSON array of objects.

BLOG POST:
Title: ${selectedPost.title}
Category: ${selectedPost.category}
URL: https://www.coachlyman.com/blog/${selectedPost.slug}
Content: ${selectedPost.content?.substring(0, 3000)}

Generate these 4 formats:
1. "email_newsletter" - A compelling email newsletter version (subject line + body, 200-300 words)
2. "social_thread" - A Twitter/X thread (5-7 tweets, numbered)
3. "video_script" - A 3-5 minute video script with intro, points, and CTA
4. "infographic_brief" - An infographic brief with title, 5-7 key data points/sections, and visual suggestions

Each object: { type, title, content }

Return ONLY the JSON array.`;

      const { data, error } = await supabase.functions.invoke("lovable-ai", {
        body: { prompt, model: "google/gemini-2.5-flash" },
      });
      if (error) throw error;

      const text = data?.text || data?.content || "[]";
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        const iconMap: Record<string, typeof Mail> = {
          email_newsletter: Mail,
          social_thread: MessageSquare,
          video_script: Video,
          infographic_brief: Image,
        };
        setOutputs(parsed.map((p: any) => ({
          ...p,
          icon: iconMap[p.type] || FileText,
        })));
        toast.success("Content repurposed into 4 formats!");
      }
    } catch (err) {
      toast.error("Failed: " + (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const copyOutput = (content: string, idx: number) => {
    navigator.clipboard.writeText(content);
    setCopiedIdx(idx);
    toast.success("Copied!");
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const TYPE_LABELS: Record<string, string> = {
    email_newsletter: "📧 Email Newsletter",
    social_thread: "🧵 Social Thread",
    video_script: "🎬 Video Script",
    infographic_brief: "📊 Infographic Brief",
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <RefreshCw className="w-5 h-5 text-primary" /> Content Repurposing Pipeline
        </CardTitle>
        <CardDescription>
          One-click: Blog → Email + Social Thread + Video Script + Infographic Brief
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Select value={selectedPostId} onValueChange={setSelectedPostId}>
            <SelectTrigger className="text-xs h-9"><SelectValue placeholder="Select a published post..." /></SelectTrigger>
            <SelectContent>
              {publishedPosts.map(p => (
                <SelectItem key={p.id} value={p.id} className="text-xs">{p.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={repurpose} disabled={generating || !selectedPostId} className="shrink-0 gap-1" size="sm">
            {generating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
            Repurpose
          </Button>
        </div>

        {/* Pipeline visualization */}
        {!outputs.length && !generating && (
          <div className="flex items-center justify-center gap-2 py-6 text-muted-foreground">
            <FileText className="w-5 h-5" />
            <span className="text-xs">→</span>
            <div className="flex gap-1">
              {[Mail, MessageSquare, Video, Image].map((Icon, i) => (
                <div key={i} className="w-8 h-8 rounded border flex items-center justify-center bg-muted/30">
                  <Icon className="w-4 h-4" />
                </div>
              ))}
            </div>
          </div>
        )}

        {generating && (
          <div className="text-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Repurposing into 4 formats...</p>
          </div>
        )}

        {outputs.map((output, i) => (
          <Card key={i} className="border">
            <CardContent className="pt-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm">{TYPE_LABELS[output.type] || output.type}</span>
                  <span className="text-xs font-medium">{output.title}</span>
                </div>
                <Button variant="ghost" size="sm" className="h-7" onClick={() => copyOutput(output.content, i)}>
                  {copiedIdx === i ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                </Button>
              </div>
              <pre className="text-[11px] text-muted-foreground whitespace-pre-wrap font-sans max-h-48 overflow-y-auto p-2 bg-muted/30 rounded">
                {output.content}
              </pre>
            </CardContent>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
}
