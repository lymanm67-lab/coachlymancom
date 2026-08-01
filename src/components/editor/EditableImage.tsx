import { useRef, useState } from "react";
import { useSiteContent, useSaveContent } from "@/hooks/useSiteContent";
import { useEditMode } from "./EditModeContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Upload, Loader2 } from "lucide-react";

interface EditableImageProps {
  /** Stable content key, e.g. "home.hero.image". */
  contentKey: string;
  /** Current hardcoded image URL. Used until an override is saved. */
  src: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

/**
 * Renders a saved image URL for `contentKey`, falling back to `src`.
 * Admins in edit mode get an upload overlay that swaps the image.
 */
export function EditableImage({ contentKey, src, alt, className, loading = "lazy" }: EditableImageProps) {
  const { get } = useSiteContent();
  const { canEdit, editing } = useEditMode();
  const save = useSaveContent();
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const url = get(contentKey, src);
  const active = canEdit && editing;

  const onPick = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Pick an image file", variant: "destructive" });
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast({ title: "Image must be under 8 MB", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `site-content/${contentKey.replace(/[^a-z0-9.-]/gi, "_")}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("ai-images")
        .upload(path, file, { contentType: file.type, upsert: true });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("ai-images").getPublicUrl(path);
      await save.mutateAsync({ key: contentKey, value: data.publicUrl, kind: "image" });
      toast({ title: "Image updated" });
    } catch (e) {
      toast({
        title: "Upload failed",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className={cn("relative inline-block", active && "ring-2 ring-primary/60 rounded-md")}>
      <img src={url} alt={alt} className={className} loading={loading} />
      {active && (
        <>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="absolute inset-0 flex items-center justify-center gap-2 bg-background/70 text-sm font-semibold text-foreground opacity-0 transition-opacity hover:opacity-100 focus:opacity-100"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {busy ? "Uploading" : "Replace image"}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onPick(f);
              e.target.value = "";
            }}
          />
        </>
      )}
    </span>
  );
}
