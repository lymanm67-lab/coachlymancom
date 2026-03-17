import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Loader2, Copy, Check, Hash, ImageIcon, X, Facebook, Instagram, Linkedin, RefreshCw, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const PLATFORMS = [
  { value: "facebook", label: "Facebook", icon: Facebook, charLimit: 5000, color: "bg-blue-600", hashtagNote: "2-5 hashtags" },
  { value: "instagram", label: "Instagram", icon: Instagram, charLimit: 2200, color: "bg-gradient-to-br from-purple-600 to-pink-500", hashtagNote: "20-30 hashtags" },
  { value: "linkedin", label: "LinkedIn", icon: Linkedin, charLimit: 3000, color: "bg-blue-700", hashtagNote: "3-5 hashtags" },
] as const;

type Platform = typeof PLATFORMS[number]["value"];

interface GeneratedContent {
  caption: string;
  hashtags: string[];
}

export function SocialContentCreator() {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState<Record<Platform, GeneratedContent>>({
    facebook: { caption: "", hashtags: [] },
    instagram: { caption: "", hashtags: [] },
    linkedin: { caption: "", hashtags: [] },
  });
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [copiedPlatform, setCopiedPlatform] = useState<string | null>(null);
  const [activePreview, setActivePreview] = useState<Platform>("facebook");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error("Image must be under 10MB"); return; }
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const generateAllCaptions = async () => {
    if (!topic.trim()) { toast.error("Enter a topic or idea first"); return; }
    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "social_content",
          topic,
          tone,
        },
      });
      if (error) throw error;
      const result = data?.result || data;
      if (result?.facebook && result?.instagram && result?.linkedin) {
        setContent({
          facebook: { caption: result.facebook.caption || "", hashtags: result.facebook.hashtags || [] },
          instagram: { caption: result.instagram.caption || "", hashtags: result.instagram.hashtags || [] },
          linkedin: { caption: result.linkedin.caption || "", hashtags: result.linkedin.hashtags || [] },
        });
        toast.success("Captions generated for all platforms!");
      } else {
        throw new Error("Unexpected response format");
      }
    } catch (err) {
      toast.error("Generation failed: " + (err as Error).message);
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = (platform: Platform) => {
    const c = content[platform];
    const fullText = c.caption + (c.hashtags.length ? "\n\n" + c.hashtags.join(" ") : "");
    navigator.clipboard.writeText(fullText);
    setCopiedPlatform(platform);
    toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} post copied!`);
    setTimeout(() => setCopiedPlatform(null), 2000);
  };

  const updateCaption = (platform: Platform, caption: string) => {
    setContent(prev => ({ ...prev, [platform]: { ...prev[platform], caption } }));
  };

  const hasContent = Object.values(content).some(c => c.caption.trim());

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-primary" /> Social Content Creator
          </CardTitle>
          <CardDescription>Generate platform-optimized posts for Facebook, Instagram & LinkedIn. Edit, then copy & paste to post.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Topic */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">Topic or Idea</label>
            <Textarea
              value={topic}
              onChange={e => setTopic(e.target.value)}
              placeholder="e.g. New coaching program launch, leadership tip about accountability, client success story..."
              className="text-sm min-h-[80px]"
            />
          </div>

          <div className="flex items-end gap-3">
            {/* Tone */}
            <div className="flex-1">
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Tone</label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">Professional</SelectItem>
                  <SelectItem value="inspirational">Inspirational</SelectItem>
                  <SelectItem value="casual">Casual & Friendly</SelectItem>
                  <SelectItem value="authoritative">Authoritative</SelectItem>
                  <SelectItem value="storytelling">Storytelling</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Image Upload */}
            <div>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => fileInputRef.current?.click()}>
                <Upload className="w-4 h-4" />
                {imagePreview ? "Change Image" : "Add Image"}
              </Button>
            </div>

            {/* Generate */}
            <Button onClick={generateAllCaptions} disabled={generating || !topic.trim()} className="gap-1.5">
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate All
            </Button>
          </div>

          {/* Image Preview */}
          {imagePreview && (
            <div className="relative inline-block">
              <img src={imagePreview} alt="Post image" className="h-24 rounded-lg border object-cover" />
              <Button
                variant="destructive"
                size="sm"
                className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                onClick={() => setImagePreview(null)}
              >
                <X className="w-3 h-3" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Platform Previews */}
      {hasContent && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              Platform Previews
              <Badge variant="outline" className="text-[10px]">Click a tab to preview & copy</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activePreview} onValueChange={(v) => setActivePreview(v as Platform)}>
              <TabsList className="mb-4">
                {PLATFORMS.map(p => (
                  <TabsTrigger key={p.value} value={p.value} className="gap-1.5">
                    <p.icon className="w-4 h-4" /> {p.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {PLATFORMS.map(platform => {
                const c = content[platform.value];
                const fullText = c.caption + (c.hashtags.length ? "\n\n" + c.hashtags.join(" ") : "");
                const isCopied = copiedPlatform === platform.value;

                return (
                  <TabsContent key={platform.value} value={platform.value} className="space-y-4">
                    {/* Mock Platform Preview */}
                    <div className="rounded-xl border-2 overflow-hidden max-w-lg">
                      {/* Platform header */}
                      <div className={`${platform.color} text-white px-4 py-2.5 flex items-center gap-2`}>
                        <platform.icon className="w-5 h-5" />
                        <span className="text-sm font-semibold">{platform.label} Preview</span>
                      </div>
                      {/* Post mock */}
                      <div className="bg-card p-4 space-y-3">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">CL</div>
                          <div>
                            <p className="text-sm font-semibold">Coach Lyman</p>
                            <p className="text-[10px] text-muted-foreground">Just now</p>
                          </div>
                        </div>
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{c.caption}</p>
                        {c.hashtags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {c.hashtags.map((tag, i) => (
                              <span key={i} className="text-xs text-primary font-medium">{tag}</span>
                            ))}
                          </div>
                        )}
                        {imagePreview && (
                          <img src={imagePreview} alt="Post" className="w-full rounded-lg border object-cover max-h-64" />
                        )}
                      </div>
                    </div>

                    {/* Edit area */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                          Edit Caption
                          <Badge variant="outline" className="text-[9px] ml-1">{platform.hashtagNote}</Badge>
                        </label>
                        <span className={`text-[10px] ${c.caption.length > platform.charLimit * 0.9 ? "text-destructive font-medium" : "text-muted-foreground"}`}>
                          {fullText.length}/{platform.charLimit}
                        </span>
                      </div>
                      <Textarea
                        value={c.caption}
                        onChange={e => updateCaption(platform.value, e.target.value)}
                        className="text-sm min-h-[100px]"
                        maxLength={platform.charLimit}
                      />
                      {c.hashtags.length > 0 && (
                        <div className="p-2 rounded border bg-muted/30">
                          <p className="text-[10px] font-medium text-muted-foreground mb-1 flex items-center gap-1"><Hash className="w-3 h-3" /> Suggested Hashtags</p>
                          <p className="text-xs">{c.hashtags.join(" ")}</p>
                        </div>
                      )}
                    </div>

                    {/* Copy Button */}
                    <Button
                      onClick={() => copyToClipboard(platform.value)}
                      className="w-full gap-2"
                      size="lg"
                      variant={isCopied ? "outline" : "default"}
                    >
                      {isCopied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      {isCopied ? "Copied!" : `Copy ${platform.label} Post`}
                    </Button>
                  </TabsContent>
                );
              })}
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default SocialContentCreator;
