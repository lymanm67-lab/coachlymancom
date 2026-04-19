import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Video, Download, Sparkles } from "lucide-react";

interface Avatar { avatar_id: string; avatar_name: string; preview_image_url?: string; }
interface Voice { voice_id: string; name: string; language?: string; gender?: string; }

const AIAvatarStudio = () => {
  const [avatars, setAvatars] = useState<Avatar[]>([]);
  const [voices, setVoices] = useState<Voice[]>([]);
  const [avatarId, setAvatarId] = useState("");
  const [voiceId, setVoiceId] = useState("");
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingLists, setLoadingLists] = useState(true);
  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [a, v] = await Promise.all([
          supabase.functions.invoke("heygen-avatar", { body: { action: "list_avatars" } }),
          supabase.functions.invoke("heygen-avatar", { body: { action: "list_voices" } }),
        ]);
        if (a.data?.avatars) setAvatars(a.data.avatars.slice(0, 100));
        if (v.data?.voices) setVoices(v.data.voices.slice(0, 200));
      } catch (e: any) {
        toast.error("Failed to load HeyGen avatars/voices");
      } finally {
        setLoadingLists(false);
      }
    })();
  }, []);

  const handleGenerate = async () => {
    if (!avatarId || !voiceId || !script.trim()) {
      toast.error("Pick an avatar, a voice, and write a script");
      return;
    }
    setLoading(true);
    setVideoUrl("");
    try {
      const { data, error } = await supabase.functions.invoke("heygen-avatar", {
        body: { action: "generate", avatar_id: avatarId, voice_id: voiceId, script },
      });
      if (error) throw error;
      if (data?.video_url) {
        setVideoUrl(data.video_url);
        toast.success("Video ready");
      } else {
        throw new Error(data?.error || "No video returned");
      }
    } catch (e: any) {
      toast.error(e.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-foreground">AI Avatar Studio</h1>
        <p className="text-sm text-muted-foreground mt-1">Generate talking-head videos with HeyGen avatars</p>
      </div>

      {loadingLists ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading avatars and voices...
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Avatar</label>
              <Select value={avatarId} onValueChange={setAvatarId}>
                <SelectTrigger><SelectValue placeholder="Choose avatar" /></SelectTrigger>
                <SelectContent>
                  {avatars.map((a) => (
                    <SelectItem key={a.avatar_id} value={a.avatar_id}>{a.avatar_name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">Voice</label>
              <Select value={voiceId} onValueChange={setVoiceId}>
                <SelectTrigger><SelectValue placeholder="Choose voice" /></SelectTrigger>
                <SelectContent>
                  {voices.map((v) => (
                    <SelectItem key={v.voice_id} value={v.voice_id}>
                      {v.name} {v.language ? `(${v.language})` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              Script ({script.length}/5000)
            </label>
            <Textarea
              value={script}
              onChange={(e) => setScript(e.target.value.slice(0, 5000))}
              placeholder="Write what your avatar should say..."
              rows={8}
              className="resize-none"
            />
          </div>

          <Button
            onClick={handleGenerate}
            disabled={loading || !avatarId || !voiceId || !script.trim()}
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? "Generating (1-3 min)..." : "Generate Avatar Video"}
          </Button>

          {videoUrl && (
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Video className="w-4 h-4 text-accent" /> Generated Video
                </p>
                <a href={videoUrl} download target="_blank" rel="noreferrer">
                  <Button variant="ghost" size="sm" className="gap-1.5">
                    <Download className="w-3.5 h-3.5" /> Download
                  </Button>
                </a>
              </div>
              <video src={videoUrl} controls className="w-full rounded-lg" />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AIAvatarStudio;
