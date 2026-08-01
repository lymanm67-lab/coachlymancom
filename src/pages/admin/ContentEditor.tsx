import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { useSiteContent, useSaveContent, useResetContent } from "@/hooks/useSiteContent";
import { EDITABLE_GROUPS, type EditableField } from "@/lib/siteContent";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, RotateCcw, Save, Search, ExternalLink, Upload } from "lucide-react";
import { Link } from "react-router-dom";

function FieldEditor({ field }: { field: EditableField }) {
  const { get } = useSiteContent();
  const save = useSaveContent();
  const reset = useResetContent();
  const { toast } = useToast();

  const stored = get(field.key, field.defaultValue);
  const [draft, setDraft] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const value = draft ?? stored;
  const changed = value !== stored;
  const isOverridden = stored !== field.defaultValue;

  const onSave = async () => {
    try {
      await save.mutateAsync({ key: field.key, value, kind: field.kind === "image" ? "image" : "text" });
      setDraft(null);
      toast({ title: "Saved", description: field.label });
    } catch (e) {
      toast({
        title: "Could not save",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const onReset = async () => {
    try {
      await reset.mutateAsync(field.key);
      setDraft(null);
      toast({ title: "Reset to original", description: field.label });
    } catch (e) {
      toast({
        title: "Could not reset",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const onUpload = async (file: File) => {
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "png";
      const path = `site-content/${field.key.replace(/[^a-z0-9.-]/gi, "_")}-${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from("ai-images")
        .upload(path, file, { contentType: file.type, upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from("ai-images").getPublicUrl(path);
      setDraft(data.publicUrl);
      toast({ title: "Uploaded", description: "Press Save to apply it." });
    } catch (e) {
      toast({
        title: "Upload failed",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="p-4 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={field.key} className="text-sm font-semibold">
          {field.label}
        </Label>
        <div className="flex items-center gap-2">
          {isOverridden && <Badge variant="secondary">Edited</Badge>}
          {changed && <Badge>Unsaved</Badge>}
        </div>
      </div>

      {field.kind === "longtext" ? (
        <Textarea
          id={field.key}
          value={value}
          rows={Math.min(14, Math.max(4, Math.ceil(value.length / 70)))}
          onChange={(e) => setDraft(e.target.value)}
          className="font-mono text-xs leading-relaxed"
        />
      ) : (
        <Input id={field.key} value={value} onChange={(e) => setDraft(e.target.value)} />
      )}

      {field.kind === "image" && value && (
        <img
          src={value}
          alt={field.label}
          className="mt-1 max-h-32 rounded-md border object-contain"
          loading="lazy"
        />
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button size="sm" onClick={onSave} disabled={!changed || save.isPending}>
          {save.isPending ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <Save className="mr-1.5 h-3.5 w-3.5" />}
          Save
        </Button>
        {field.kind === "image" && (
          <Button size="sm" variant="outline" asChild disabled={uploading}>
            <label className="cursor-pointer">
              {uploading ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="mr-1.5 h-3.5 w-3.5" />
              )}
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onUpload(f);
                  e.target.value = "";
                }}
              />
            </label>
          </Button>
        )}
        {isOverridden && (
          <Button size="sm" variant="ghost" onClick={onReset} disabled={reset.isPending}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset to original
          </Button>
        )}
        {changed && (
          <Button size="sm" variant="ghost" onClick={() => setDraft(null)}>
            Discard
          </Button>
        )}
      </div>
      {field.help && <p className="text-xs text-muted-foreground">{field.help}</p>}
    </Card>
  );
}

export default function ContentEditor() {
  const { checking, isAdmin } = useRequireAdmin();
  const { loading } = useSiteContent();
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return EDITABLE_GROUPS;
    return EDITABLE_GROUPS.map((g) => ({
      ...g,
      fields: g.fields.filter(
        (f) => f.label.toLowerCase().includes(q) || f.defaultValue.toLowerCase().includes(q),
      ),
    })).filter((g) => g.fields.length > 0);
  }, [query]);

  if (checking || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <Helmet>
        <title>Content Editor | Admin</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <header className="mb-6 space-y-2">
        <h1 className="font-heading text-3xl font-bold">Content Editor</h1>
        <p className="text-muted-foreground">
          Edit copy, links, and images yourself. Changes save straight to the database and take effect
          immediately, with no build and no credits used.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button size="sm" variant="outline" asChild>
            <Link to="/admin/newsletter/ebn-preview">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Preview EBN newsletter
            </Link>
          </Button>
          <Button size="sm" variant="outline" asChild>
            <Link to="/admin/newsletter/weekly-preview">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Preview weekly newsletter
            </Link>
          </Button>
        </div>
      </header>

      <div className="relative mb-5">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search any wording to find the field that holds it"
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : groups.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">No fields match that search.</p>
      ) : (
        <Tabs defaultValue={groups[0].id}>
          <TabsList className="mb-4 flex-wrap">
            {groups.map((g) => (
              <TabsTrigger key={g.id} value={g.id}>
                {g.label}
                <span className="ml-1.5 text-xs text-muted-foreground">{g.fields.length}</span>
              </TabsTrigger>
            ))}
          </TabsList>
          {groups.map((g) => (
            <TabsContent key={g.id} value={g.id} className="space-y-3">
              <p className="text-sm text-muted-foreground">{g.description}</p>
              {g.fields.map((f) => (
                <FieldEditor key={f.key} field={f} />
              ))}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
