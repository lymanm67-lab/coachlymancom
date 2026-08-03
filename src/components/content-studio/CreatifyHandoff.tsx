import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Clapperboard, Copy, ExternalLink, Image as ImageIcon, Loader2, Save, Trash2, CheckCircle2, Upload, Link2 } from "lucide-react";

type Mode = "avatar" | "product" | "ad_clone";

interface Handoff {
  id: string;
  user_id: string;
  mode: Mode;
  title: string;
  script: string;
  image_urls: string[];
  reference_url: string | null;
  output_url: string | null;
  status: "draft" | "sent" | "completed";
  notes: string | null;
  created_at: string;
}

const MODE_META: Record<Mode, { label: string; desc: string; creatifyUrl: string }> = {
  avatar: {
    label: "AI Avatar Video",
    desc: "Talking-head video from a script + a stock avatar/voice on Creatify.",
    creatifyUrl: "https://app.creatify.ai/projects/avatar",
  },
  product: {
    label: "Product Video",
    desc: "Showcase video from product images + a script on Creatify.",
    creatifyUrl: "https://app.creatify.ai/projects/product",
  },
  ad_clone: {
    label: "Ad Clone",
    desc: "Recreate a winning ad using a reference URL + your product on Creatify.",
    creatifyUrl: "https://app.creatify.ai/projects/ad-clone",
  },
};

export default function CreatifyHandoff() {
  const [mode, setMode] = useState<Mode>("avatar");
  const [title, setTitle] = useState("");
  const [script, setScript] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [outputUrl, setOutputUrl] = useState("");
  const [notes, setNotes] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [history, setHistory] = useState<Handoff[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  const refresh = async () => {
    const { data, error } = await supabase
      .from("creatify_handoffs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) {
      toast.error("Could not load history");
      return;
    }
    setHistory((data as Handoff[]) ?? []);
  };

  useEffect(() => {
    if (userId) refresh();
  }, [userId]);

  const reset = () => {
    setEditingId(null);
    setTitle("");
    setScript("");
    setReferenceUrl("");
    setImageUrls([]);
    setOutputUrl("");
    setNotes("");
  };

  const loadIntoForm = (h: Handoff) => {
    setEditingId(h.id);
    setMode(h.mode);
    setTitle(h.title);
    setScript(h.script);
    setReferenceUrl(h.reference_url ?? "");
    setImageUrls(h.image_urls ?? []);
    setOutputUrl(h.output_url ?? "");
    setNotes(h.notes ?? "");
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || !userId) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const ext = file.name.split(".").pop() ?? "png";
        const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage.from("creatify-assets").upload(path, file, {
          cacheControl: "3600",
          contentType: file.type,
        });
        if (upErr) throw upErr;
        // Bucket is private: hand off a time-limited signed link (7 days) instead
        // of a permanent public URL so assets are not readable by anyone.
        const { data, error: signErr } = await supabase.storage
          .from("creatify-assets")
          .createSignedUrl(path, 60 * 60 * 24 * 7);
        if (signErr) throw signErr;
        if (data?.signedUrl) uploaded.push(data.signedUrl);

      }
      setImageUrls((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (e: any) {
      toast.error(e?.message ?? "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url: string) => setImageUrls((prev) => prev.filter((u) => u !== url));

  const saveDraft = async (status: "draft" | "sent" | "completed" = "draft") => {
    if (!userId) {
      toast.error("Sign in required");
      return;
    }
    if (!script.trim() && mode !== "ad_clone") {
      toast.error("Script is required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        user_id: userId,
        mode,
        title: title.trim() || `${MODE_META[mode].label} — ${new Date().toLocaleDateString()}`,
        script,
        image_urls: imageUrls,
        reference_url: referenceUrl || null,
        output_url: outputUrl || null,
        notes: notes || null,
        status,
      };
      if (editingId) {
        const { error } = await supabase.from("creatify_handoffs").update(payload).eq("id", editingId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase.from("creatify_handoffs").insert(payload).select("id").single();
        if (error) throw error;
        if (data) setEditingId(data.id);
      }
      toast.success(status === "completed" ? "Marked complete" : status === "sent" ? "Marked as sent to Creatify" : "Draft saved");
      refresh();
    } catch (e: any) {
      toast.error(e?.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const copyAndOpen = async () => {
    // Build a comprehensive clipboard payload Creatify can consume
    const lines: string[] = [];
    if (title) lines.push(`# ${title}\n`);
    if (script) lines.push(script);
    if (mode === "product" && imageUrls.length) {
      lines.push("\n\n--- Product images ---");
      imageUrls.forEach((u) => lines.push(u));
    }
    if (mode === "ad_clone" && referenceUrl) {
      lines.push(`\n\n--- Reference ad ---\n${referenceUrl}`);
    }
    const payload = lines.join("\n");
    try {
      await navigator.clipboard.writeText(payload);
      toast.success("Script copied to clipboard");
    } catch {
      toast.warning("Could not copy automatically. Copy from the script box.");
    }
    await saveDraft("sent");
    window.open(MODE_META[mode].creatifyUrl, "_blank", "noopener,noreferrer");
  };

  const copyValue = async (value: string, label = "Copied") => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(label);
    } catch {
      toast.error("Copy failed");
    }
  };

  const deleteHandoff = async (id: string) => {
    if (!confirm("Delete this handoff?")) return;
    const { error } = await supabase.from("creatify_handoffs").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Deleted");
    if (editingId === id) reset();
    refresh();
  };

  return (
    <Card className="border-accent/30">
      <CardHeader>
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div>
            <CardTitle className="font-heading flex items-center gap-2">
              <Clapperboard className="w-5 h-5 text-accent" />
              Creatify Handoff
              <Badge variant="outline" className="text-[10px]">No API needed</Badge>
            </CardTitle>
            <CardDescription>
              Build script + assets here, copy to clipboard, generate on Creatify, then paste the MP4 URL back.
            </CardDescription>
          </div>
          {editingId && (
            <Button variant="ghost" size="sm" onClick={reset}>
              + New handoff
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Mode selector */}
        <Tabs value={mode} onValueChange={(v) => setMode(v as Mode)}>
          <TabsList className="grid grid-cols-3">
            <TabsTrigger value="avatar">AI Avatar</TabsTrigger>
            <TabsTrigger value="product">Product Video</TabsTrigger>
            <TabsTrigger value="ad_clone">Ad Clone</TabsTrigger>
          </TabsList>
          {(["avatar", "product", "ad_clone"] as Mode[]).map((m) => (
            <TabsContent key={m} value={m} className="text-xs text-muted-foreground pt-2">
              {MODE_META[m].desc}
            </TabsContent>
          ))}
        </Tabs>

        {/* Title */}
        <div className="space-y-1.5">
          <Label htmlFor="creatify-title">Title (internal)</Label>
          <Input
            id="creatify-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Pre-Audit Survival Kit launch"
          />
        </div>

        {/* Script */}
        {mode !== "ad_clone" && (
          <div className="space-y-1.5">
            <Label htmlFor="creatify-script">
              Script {mode === "avatar" ? "(read by avatar)" : "(voiceover)"}
            </Label>
            <Textarea
              id="creatify-script"
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={8}
              placeholder="Write the script Creatify should use. Spell out acronyms for cleaner TTS."
              className="font-body"
            />
            <p className="text-[11px] text-muted-foreground">
              {script.length} chars · ~{Math.max(1, Math.round(script.split(/\s+/).filter(Boolean).length / 2.5))}s @ 150wpm
            </p>
          </div>
        )}

        {/* Reference URL for ad clone */}
        {mode === "ad_clone" && (
          <div className="space-y-1.5">
            <Label htmlFor="creatify-ref">Reference ad URL</Label>
            <Input
              id="creatify-ref"
              value={referenceUrl}
              onChange={(e) => setReferenceUrl(e.target.value)}
              placeholder="https://www.tiktok.com/... or https://www.facebook.com/ads/library/?id=..."
            />
            <Label htmlFor="creatify-script-ad" className="pt-2">Optional alternate script / talking points</Label>
            <Textarea
              id="creatify-script-ad"
              value={script}
              onChange={(e) => setScript(e.target.value)}
              rows={4}
              placeholder="What you want Creatify to emphasize when cloning the ad."
            />
          </div>
        )}

        {/* Product images */}
        {(mode === "product" || mode === "ad_clone") && (
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <ImageIcon className="w-4 h-4" />
              {mode === "product" ? "Product images" : "Your product images"}
            </Label>
            <div className="flex items-center gap-2">
              <Button asChild variant="outline" size="sm" disabled={uploading}>
                <label className="cursor-pointer">
                  {uploading ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Upload className="w-4 h-4 mr-1" />}
                  Upload images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files)}
                  />
                </label>
              </Button>
              <span className="text-xs text-muted-foreground">{imageUrls.length} uploaded</span>
            </div>
            {imageUrls.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {imageUrls.map((url) => (
                  <div key={url} className="relative group rounded-lg overflow-hidden border bg-muted/30">
                    <img src={url} alt="Asset" className="w-full h-24 object-cover" loading="lazy" />
                    <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition">
                      <Button size="icon" variant="secondary" className="h-6 w-6" onClick={() => copyValue(url, "URL copied")}>
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="destructive" className="h-6 w-6" onClick={() => removeImage(url)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="text-[11px] text-muted-foreground">
              Images are saved publicly so you can paste the URL into Creatify or upload the file directly.
            </p>
          </div>
        )}

        {/* Action row */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
          <Button onClick={copyAndOpen} className="flex-1 min-w-[200px]" disabled={saving}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Copy script &amp; open Creatify
          </Button>
          <Button variant="outline" onClick={() => saveDraft("draft")} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            Save draft
          </Button>
        </div>

        {/* Paste back result */}
        <div className="space-y-2 rounded-lg border border-accent/30 bg-accent/5 p-3">
          <Label htmlFor="creatify-output" className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-accent" />
            Paste finished MP4 URL from Creatify
          </Label>
          <div className="flex gap-2">
            <Input
              id="creatify-output"
              value={outputUrl}
              onChange={(e) => setOutputUrl(e.target.value)}
              placeholder="https://app.creatify.ai/.../video.mp4"
            />
            <Button onClick={() => saveDraft("completed")} disabled={!outputUrl || saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 mr-1" />}
              Mark complete
            </Button>
          </div>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes (optional): voice used, avatar, settings, what worked, etc."
            rows={2}
          />
        </div>

        {/* History */}
        {history.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent handoffs</p>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {history.map((h) => (
                <div
                  key={h.id}
                  className={`flex items-center gap-2 text-xs p-2 rounded-md border hover:border-accent/50 cursor-pointer ${
                    editingId === h.id ? "border-accent bg-accent/5" : "border-border"
                  }`}
                  onClick={() => loadIntoForm(h)}
                >
                  <Badge variant="outline" className="text-[10px] capitalize">{h.mode.replace("_", " ")}</Badge>
                  <span className="flex-1 truncate">{h.title}</span>
                  <Badge
                    variant={h.status === "completed" ? "default" : h.status === "sent" ? "secondary" : "outline"}
                    className="text-[10px] capitalize"
                  >
                    {h.status}
                  </Badge>
                  {h.output_url && (
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6"
                      onClick={(e) => { e.stopPropagation(); window.open(h.output_url!, "_blank"); }}
                      title="Open MP4"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 text-destructive"
                    onClick={(e) => { e.stopPropagation(); deleteHandoff(h.id); }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
