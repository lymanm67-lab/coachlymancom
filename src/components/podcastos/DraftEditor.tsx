import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

type Json = unknown;

const label = (key: string) => key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());

function setAt(obj: Json, path: (string | number)[], value: string): Json {
  if (!path.length) return value;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[head as number] = setAt(copy[head as number], rest, value);
    return copy;
  }
  const o = (obj ?? {}) as Record<string, Json>;
  return { ...o, [head]: setAt(o[head as string], rest, value) };
}

/** Renders every text inside a draft as an editable box, keeping its shape. */
function Fields({ value, path, onChange }: { value: Json; path: (string | number)[]; onChange: (p: (string | number)[], v: string) => void }) {
  if (typeof value === "string" || typeof value === "number") {
    const text = String(value);
    return (
      <Textarea
        value={text}
        rows={Math.min(12, Math.max(1, Math.ceil(text.length / 70)))}
        onChange={(e) => onChange(path, e.target.value)}
        className="text-sm"
      />
    );
  }
  if (Array.isArray(value)) {
    return (
      <div className="space-y-2 border-l pl-3">
        {value.map((v, i) => (
          <Fields key={i} value={v} path={[...path, i]} onChange={onChange} />
        ))}
      </div>
    );
  }
  if (value && typeof value === "object") {
    return (
      <div className="space-y-2">
        {Object.entries(value as Record<string, Json>).map(([k, v]) => (
          <div key={k} className="space-y-1">
            <p className="text-xs font-semibold uppercase text-muted-foreground">{label(k)}</p>
            <Fields value={v} path={[...path, k]} onChange={onChange} />
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function DraftEditor({
  projectId,
  kind,
  content,
  onDone,
}: {
  projectId: string;
  kind: string;
  content: Record<string, unknown>;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState<Json>(content);
  const [saving, setSaving] = useState(false);
  const qc = useQueryClient();
  const { toast } = useToast();

  const save = async () => {
    setSaving(true);
    const { error } = await supabase
      .from("pos_generated_content")
      .update({ content: draft as never, updated_at: new Date().toISOString() })
      .eq("project_id", projectId)
      .eq("content_type", kind);
    setSaving(false);
    if (error) {
      toast({ title: "Could not save", description: error.message, variant: "destructive" });
      return;
    }
    await qc.invalidateQueries({ queryKey: ["pos-content", projectId] });
    toast({ title: "Changes saved" });
    onDone();
  };

  return (
    <div className="space-y-3">
      <Fields value={draft} path={[]} onChange={(p, v) => setDraft((d) => setAt(d, p, v))} />
      <div className="flex gap-2">
        <Button size="sm" onClick={save} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
        <Button size="sm" variant="outline" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
