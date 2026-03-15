import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clapperboard, FileText, Loader2, Video, Copy, MonitorPlay } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

export function VideoScriptsTab({ published }: { published: any[] }) {
  const navigate = useNavigate();
  const [scriptTopic, setScriptTopic] = useState("");
  const [scriptNiche, setScriptNiche] = useState("Focused Driven Lifestyle Coaching");
  const [scriptResult, setScriptResult] = useState<any>(null);
  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptFromPostId, setScriptFromPostId] = useState<string | null>(null);

  const handleGenerateScript = async (mode: "standalone" | "blog_to_script", postId?: string) => {
    setScriptLoading(true);
    try {
      const body: any = { action: mode };
      if (mode === "standalone") {
        if (!scriptTopic.trim()) { toast.error("Enter a topic first"); setScriptLoading(false); return; }
        body.topic = scriptTopic;
        body.niche = scriptNiche;
      } else {
        body.post_id = postId;
      }
      const { data, error } = await supabase.functions.invoke("video-script-generator", { body });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setScriptResult(data);
      toast.success("Video script generated!");
    } catch (err) {
      toast.error("Script generation failed: " + (err as Error).message);
    } finally {
      setScriptLoading(false);
      setScriptFromPostId(null);
    }
  };

  const handleLaunchInTeleprompter = () => {
    if (!scriptResult) return;
    const fullScript = scriptResult.sections?.map((s: any) => `[${s.timestamp}] ${s.title}\n\n${s.script}`).join("\n\n---\n\n") || "";
    // Store script in sessionStorage for teleprompter to pick up
    sessionStorage.setItem("teleprompter-script", fullScript);
    sessionStorage.setItem("teleprompter-title", scriptResult.youtube_title || "Generated Script");
    navigate("/teleprompter");
    toast.success("Script loaded into Teleprompter!");
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-accent/20">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Clapperboard className="w-5 h-5 text-accent" />Create Video Script</CardTitle>
          <CardDescription>Generate a standalone YouTube script from a topic</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="text-sm font-medium mb-1 block">Topic</label>
              <Textarea value={scriptTopic} onChange={(e) => setScriptTopic(e.target.value)} placeholder="e.g., How DODD agencies can avoid compliance fines in 2026" rows={3} />
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block">Niche</label>
                <Select value={scriptNiche} onValueChange={setScriptNiche}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Sacred Greeks">Sacred Greeks</SelectItem>
                    <SelectItem value="Focused Driven Compliance">Focused Driven Compliance</SelectItem>
                    <SelectItem value="Focused Driven Lifestyle Coaching">Focused Driven Lifestyle Coaching</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => handleGenerateScript("standalone")} disabled={scriptLoading || !scriptTopic.trim()} className="w-full bg-accent hover:bg-accent/90">
                {scriptLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Video className="w-4 h-4 mr-2" />}
                {scriptLoading ? "Generating..." : "Generate Script"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-2">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><FileText className="w-5 h-5 text-accent" />Blog → Video Script</CardTitle>
          <CardDescription>Pick a published post and turn it into a YouTube script</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {published.slice(0, 15).map((post: any) => (
              <div key={post.id} className="flex items-center justify-between p-2 rounded-lg border hover:bg-muted/50 transition-colors">
                <div className="flex-1 min-w-0 mr-2">
                  <p className="text-sm font-medium truncate">{post.title}</p>
                  <Badge variant="outline" className="text-xs">{post.category}</Badge>
                </div>
                <Button size="sm" variant="outline" disabled={scriptLoading && scriptFromPostId === post.id} onClick={() => { setScriptFromPostId(post.id); handleGenerateScript("blog_to_script", post.id); }}>
                  {scriptLoading && scriptFromPostId === post.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Video className="w-3 h-3 mr-1" />}
                  Script
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {scriptResult && (
        <Card className="border-2 border-accent/30 bg-accent/5">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2"><Clapperboard className="w-5 h-5 text-accent" />{scriptResult.youtube_title}</CardTitle>
            <CardDescription>{scriptResult.estimated_duration} • {scriptResult.tags?.length || 0} tags</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-accent/10 rounded-lg border border-accent/20">
              <p className="text-xs font-medium text-accent mb-1">📋 YouTube Description:</p>
              <p className="text-sm whitespace-pre-wrap">{scriptResult.youtube_description}</p>
            </div>
            {scriptResult.tags && (
              <div className="flex flex-wrap gap-1">
                {scriptResult.tags.map((tag: string, i: number) => (
                  <Badge key={i} variant="secondary" className="text-xs">{tag}</Badge>
                ))}
              </div>
            )}
            {scriptResult.sections?.map((section: any, i: number) => (
              <div key={i} className="p-3 bg-background rounded-lg border">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">{section.timestamp}</Badge>
                  <span className="font-medium text-sm">{section.title}</span>
                </div>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{section.script}</p>
              </div>
            ))}
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => {
                const fullScript = scriptResult.sections?.map((s: any) => `[${s.timestamp}] ${s.title}\n\n${s.script}`).join("\n\n---\n\n") || "";
                navigator.clipboard.writeText(fullScript);
                toast.success("Script copied!");
              }}>
                <Copy className="w-4 h-4 mr-1" /> Copy Script
              </Button>
              <Button size="sm" className="bg-accent hover:bg-accent/90 gap-1" onClick={handleLaunchInTeleprompter}>
                <MonitorPlay className="w-4 h-4" /> Launch in Teleprompter
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
