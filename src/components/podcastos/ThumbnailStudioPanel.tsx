import { useState } from "react";
import { Loader2, Sparkles, Check, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

type Variant = {
  path: string;
  url: string | null;
  score: number | null;
  reason: string;
  tips: string[];
  style: string;
};

const STYLE_OPTIONS = [
  { value: "split", label: "Split screen (host and guest)" },
  { value: "reaction", label: "Big reaction faces" },
  { value: "conversation", label: "Cinematic studio conversation" },
  { value: "bold", label: "Bold poster cutout" },
];

const HOST_KEY = "pos-host-photo-path";

export default function ThumbnailStudioPanel({
  projectId,
  title,
  onUse,
}: {
  projectId: string;
  title: string;
  onUse: (path: string, previewUrl: string) => void;
}) {
  const { toast } = useToast();
  const [hostPath, setHostPath] = useState<string>(() => localStorage.getItem(HOST_KEY) ?? "");
  const [hostPreview, setHostPreview] = useState<string>("");
  const [guestPath, setGuestPath] = useState<string>("");
  const [guestPreview, setGuestPreview] = useState<string>("");
  const [style, setStyle] = useState("split");
  const [overlay, setOverlay] = useState("");
  const [notes, setNotes] = useState("");
  const [count, setCount] = useState("2");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"host" | "guest" | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [used, setUsed] = useState<string>("");

  const uploadRef = async (file: File, kind: "host" | "guest") => {
    setUploading(kind);
    try {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) throw new Error("You must be signed in to upload a photo.");
      const ext = file.name.split(".").pop()?.toLowerCase() || "png";
      const path = `${userId}/thumb-refs/${projectId}-${kind}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("podcastos-media").upload(path, file, {
        contentType: file.type || "image/png",
        upsert: true,
      });
      if (error) throw error;
      if (kind === "host") {
        setHostPath(path);
        setHostPreview(URL.createObjectURL(file));
        localStorage.setItem(HOST_KEY, path);
      } else {
        setGuestPath(path);
        setGuestPreview(URL.createObjectURL(file));
      }
    } catch (e) {
      toast({
        title: "Photo upload failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setUploading(null);
    }
  };

  const generate = async () => {
    if (!hostPath) {
      toast({
        title: "Add your photo first",
        description: "Upload a clear headshot of yourself, and the guest photo when you have one.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const runs = Number(count) || 1;
      const results = await Promise.all(
        Array.from({ length: runs }).map(() =>
          supabase.functions.invoke("podcastos-thumbnail", {
            body: {
              project_id: projectId,
              title,
              host_path: hostPath,
              guest_path: guestPath || undefined,
              style,
              overlay_text: overlay.trim() || undefined,
              notes: notes.trim() || undefined,
            },
          }),
        ),
      );

      const good: Variant[] = [];
      let firstError = "";
      for (const r of results) {
        const payload = r.data as (Variant & { error?: string }) | null;
        if (r.error || payload?.error) {
          firstError = payload?.error || r.error?.message || "Thumbnail generation failed";
          continue;
        }
        if (payload?.path) good.push(payload);
      }

      if (!good.length) throw new Error(firstError || "No thumbnails were generated");

      setVariants((prev) =>
        [...good, ...prev].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 12),
      );
      if (firstError) {
        toast({ title: "Some variants failed", description: firstError });
      } else {
        toast({ title: "Thumbnails ready", description: "Pick the highest viral score and use it." });
      }
    } catch (e) {
      toast({
        title: "Thumbnail generation failed",
        description: e instanceof Error ? e.message : "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  const scoreTone = (score: number | null) => {
    if (score === null) return "bg-muted text-muted-foreground";
    if (score >= 80) return "bg-primary text-primary-foreground";
    if (score >= 60) return "bg-secondary text-secondary-foreground";
    return "bg-destructive/15 text-destructive";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Sparkles className="h-4 w-4 text-primary" />
          AI thumbnail studio
        </CardTitle>
        <CardDescription>
          Blend your headshot with the guest photo into a clickable 16 by 9 thumbnail, then compare viral scores.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label>Your photo (host)</Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadRef(f, "host");
              }}
            />
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {uploading === "host" && <Loader2 className="h-3 w-3 animate-spin" />}
              {hostPreview ? (
                <img src={hostPreview} alt="Host reference photo" className="h-14 w-14 rounded object-cover" />
              ) : hostPath ? (
                <span>Saved photo on file. Upload a new one to replace it.</span>
              ) : (
                <span>Front facing headshot works best.</span>
              )}
            </div>
          </div>
          <div>
            <Label>Guest photo (optional)</Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void uploadRef(f, "guest");
              }}
            />
            <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
              {uploading === "guest" && <Loader2 className="h-3 w-3 animate-spin" />}
              {guestPreview ? (
                <img src={guestPreview} alt="Guest reference photo" className="h-14 w-14 rounded object-cover" />
              ) : (
                <span>Leave empty for a solo episode.</span>
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label>Style</Label>
            <Select value={style} onValueChange={setStyle}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STYLE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Overlay text (optional)</Label>
            <Input
              value={overlay}
              onChange={(e) => setOverlay(e.target.value)}
              placeholder="I CANT TO I WILL"
              maxLength={40}
            />
          </div>
          <div>
            <Label>Variants</Label>
            <Select value={count} onValueChange={setCount}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 variant</SelectItem>
                <SelectItem value="2">2 variants</SelectItem>
                <SelectItem value="3">3 variants</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Art direction notes (optional)</Label>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Navy and gold color scheme, city skyline behind us"
          />
        </div>

        <Button onClick={generate} disabled={busy || uploading !== null}>
          {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
          {busy ? "Generating thumbnails" : "Generate thumbnails"}
        </Button>
        {busy && (
          <p className="text-xs text-muted-foreground">
            Image generation takes up to a minute per variant. Keep this tab open.
          </p>
        )}

        {variants.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2">
            {variants.map((v) => (
              <div key={v.path} className="space-y-2 rounded-lg border p-3">
                {v.url && (
                  <img
                    src={v.url}
                    alt={`AI generated podcast thumbnail, ${v.style} style`}
                    className="aspect-video w-full rounded object-cover"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <Badge className={scoreTone(v.score)}>
                    <Flame className="mr-1 h-3 w-3" />
                    Viral score {v.score ?? "n/a"}
                  </Badge>
                  <Button
                    size="sm"
                    variant={used === v.path ? "secondary" : "default"}
                    onClick={() => {
                      onUse(v.path, v.url ?? "");
                      setUsed(v.path);
                      toast({ title: "Thumbnail selected", description: "It will be set on the YouTube upload." });
                    }}
                  >
                    {used === v.path ? <Check className="mr-1 h-3 w-3" /> : null}
                    {used === v.path ? "In use" : "Use for YouTube"}
                  </Button>
                </div>
                {v.reason && <p className="text-xs text-muted-foreground">{v.reason}</p>}
                {v.tips.length > 0 && (
                  <ul className="list-disc pl-4 text-xs text-muted-foreground">
                    {v.tips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
