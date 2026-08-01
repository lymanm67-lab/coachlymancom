import { useEditMode } from "./EditModeContext";
import { Button } from "@/components/ui/button";
import { Pencil, Check, Settings2 } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Floating control shown only to admins. Turns inline editing on and off and
 * links to the full content editor.
 */
export function EditModeToggle() {
  const { canEdit, editing, toggle } = useEditMode();

  if (!canEdit) return null;

  return (
    <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2">
      <Button
        size="sm"
        variant={editing ? "default" : "secondary"}
        onClick={toggle}
        className="shadow-lg"
        aria-pressed={editing}
      >
        {editing ? <Check className="mr-1.5 h-4 w-4" /> : <Pencil className="mr-1.5 h-4 w-4" />}
        {editing ? "Done editing" : "Edit page"}
      </Button>
      <Button size="sm" variant="outline" asChild className="shadow-lg">
        <Link to="/admin/content-editor" aria-label="Open content editor">
          <Settings2 className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
