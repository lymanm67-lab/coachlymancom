import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Video, Sparkles, RefreshCw, Download } from "lucide-react";

interface Avatar {
  avatar_id: string;
  avatar_name: string;
  preview_image_url?: string;
  gender?: string;
}

interface Voice {
  voice_id: string;
  name: string;
  language: string;
  gender?: string;
  preview_audio?: string;
}

const AIAvatarStudio = () => {
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [avatarId, setAvatarId] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [script, setScript] = useState("");
  const [bgColor, setBgColor] = useState("#0F172A");
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [voiceFilter, setVoiceFilter] = useState("");

  const loadLists = async () => {
    setLoadingLists(true);
    try {
      const [avRes, vRes] = await Promise.all([
        supabase.functions.invoke("heygen-avatar", { body: { action: "list_avatars" } }),
        supabase.functions.invoke("heygen-avatar", { body: { action: "list_voices" } }),
      ]);
      if (avRes.error) throw avRes.error;
      if (vRes.error) throw vRes.error;
      setAvatars(avRes.data?.data?.avatars || []);
      setVoices(vRes.data?.data?.voices || []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed to load avatars and voices";
      toast.error(msg);
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    loadLists();
  }, []);

  const handleGenerate = async () => {
    if (!avatarId || !voiceId || !script.trim()) {
      toast.error("Pick an avatar, voice, and write a script");
      return;
    }
    setGenerating(true);
    setResultUrl(null);
    try {
      const { data, error } = await supabase.functions.invoke("heygen-avatar", {
        body: {
          action: "generate",
          avatar_id: avatarId,
          voice_id: voiceId,
          script,
          background_color: bgColor,
        },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setResultUrl(data.video_url);
      toast.success("Avatar video ready");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Generation failed";
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };

  const filteredVoices = voices.filter((v) =>
    !voiceFilter ||
    v.name?.toLowerCase().includes(voiceFilter.toLowerCase()) ||
    v.language?.toLowerCase().includes(voiceFilter.toLowerCase())
  ).slice(0, 200);

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold flex items-center gap-3">
            <Video className="w-8 h-8 text-accent" />
            AI Avatar Studio
          </h1>
          <p className="text-muted-foreground mt-1">
            Generate talking avatar videos with HeyGen. Pick an avatar, a voice, paste a script.
          </p>
        </div>
        <Button variant="outline" onClick={loadLists} disabled={loadingLists}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loadingLists ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>1. Avatar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingLists ? (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading avatars...
              </div>
            ) : (
              <Select value={avatarId} onValueChange={setAvatarId}>
                <SelectTrigger>
                  <SelectValue placeholder={`Choose from ${avatars.length} avatars`} />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {avatars.map((a) => (
                    <SelectItem key={a.avatar_id} value={a.avatar_id}>
                      {a.avatar_name} {a.gender ? `(${a.gender})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {avatarId && (
              <div className="text-xs text-muted-foreground">
                Selected: <span className="font-mono">{avatarId}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>2. Voice</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              placeholder="Filter by name or language (e.g. en-US)"
              value={voiceFilter}
              onChange={(e) => setVoiceFilter(e.target.value)}
            />
            {loadingLists ? (
              <div className="flex items-center gap-2 text-muted-foreground text-sm">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading voices...
              </div>
            ) : (
              <Select value={voiceId} onValueChange={setVoiceId}>
                <SelectTrigger>
                  <SelectValue placeholder={`Choose from ${filteredVoices.length} voices`} />
                </SelectTrigger>
                <SelectContent className="max-h-80">
                  {filteredVoices.map((v) => (
                    <SelectItem key={v.voice_id} value={v.voice_id}>
                      {v.name} — {v.language} {v.gender ? `(${v.gender})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>3. Script & Background</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Script (max 5000 characters)</Label>
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value)}
              placeholder="Paste the script your avatar will speak..."
              rows={8}
              className="mt-1"
              maxLength={5000}
            />
            <div className="text-xs text-muted-foreground mt-1">{script.length} / 5000</div>
          </div>
          <div className="flex items-center gap-3">
            <Label className="shrink-0">Background</Label>
            <Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-20 h-10 p-1" />
            <Input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-32 font-mono" />
          </div>
          <Button onClick={handleGenerate} disabled={generating} size="lg" className="w-full">
            {generating ? (
              <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating (this can take 1-5 minutes)...</>
            ) : (
              <><Sparkles className="w-4 h-4 mr-2" /> Generate Avatar Video</>
            )}
          </Button>
        </CardContent>
      </Card>

      {resultUrl && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Result</span>
              <Button asChild variant="outline" size="sm">
                <a href={resultUrl} download target="_blank" rel="noreferrer">
                  <Download className="w-4 h-4 mr-2" /> Download
                </a>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <video src={resultUrl} controls className="w-full rounded-lg border border-border" />
            <div className="text-xs text-muted-foreground mt-2 break-all">{resultUrl}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default AIAvatarStudio;
