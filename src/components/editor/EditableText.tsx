import { useEffect, useRef, useState } from "react";
import { useSiteContent, useSaveContent } from "@/hooks/useSiteContent";
import { useEditMode } from "./EditModeContext";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface EditableTextProps {
  /** Stable content key, e.g. "home.hero.headline". */
  contentKey: string;
  /** The current hardcoded copy. Used until an override is saved. */
  children: string;
  /** Element to render. Defaults to a span. */
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  className?: string;
}

/**
 * Renders saved copy for `contentKey`, falling back to `children`.
 * Admins with edit mode on can click the text and type directly.
 */
export function EditableText({ contentKey, children, as = "span", className }: EditableTextProps) {
  const { get } = useSiteContent();
  const { canEdit, editing } = useEditMode();
  const save = useSaveContent();
  const { toast } = useToast();
  const ref = useRef<HTMLElement>(null);
  const [dirty, setDirty] = useState(false);

  const value = get(contentKey, children);
  const active = canEdit && editing;

  // Keep the DOM text in sync when not actively being typed into.
  useEffect(() => {
    if (ref.current && !dirty) ref.current.textContent = value;
  }, [value, dirty]);

  const commit = async () => {
    const next = ref.current?.textContent?.trim() ?? "";
    setDirty(false);
    if (next === value) return;
    try {
      await save.mutateAsync({ key: contentKey, value: next, kind: "text" });
      toast({ title: "Saved" });
    } catch {
      toast({ title: "Could not save", variant: "destructive" });
      if (ref.current) ref.current.textContent = value;
    }
  };

  const Tag = as as "span";

  return (
    <Tag
      ref={ref as never}
      className={cn(
        className,
        active &&
          "outline-dashed outline-2 outline-offset-2 outline-primary/60 rounded-sm cursor-text focus:outline-primary",
      )}
      contentEditable={active}
      suppressContentEditableWarning
      spellCheck={active}
      onInput={() => setDirty(true)}
      onBlur={active ? commit : undefined}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setDirty(false);
          if (ref.current) ref.current.textContent = value;
          ref.current?.blur();
        }
      }}
      title={active ? `Editing: ${contentKey}` : undefined}
    >
      {value}
    </Tag>
  );
}
