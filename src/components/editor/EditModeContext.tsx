import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

interface EditModeValue {
  /** True when the signed-in user is an admin and may edit content. */
  canEdit: boolean;
  /** True when inline editing is actively switched on. */
  editing: boolean;
  toggle: () => void;
}

const EditModeContext = createContext<EditModeValue>({
  canEdit: false,
  editing: false,
  toggle: () => {},
});

export function useEditMode() {
  return useContext(EditModeContext);
}

/**
 * Detects admin status once, then exposes an inline edit toggle.
 * Non-admins and signed-out visitors get canEdit=false and never see controls.
 */
export function EditModeProvider({ children }: { children: ReactNode }) {
  const [canEdit, setCanEdit] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      const { data: session } = await supabase.auth.getSession();
      const userId = session.session?.user?.id;
      if (!userId) {
        if (!cancelled) {
          setCanEdit(false);
          setEditing(false);
        }
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", userId)
        .eq("role", "admin")
        .maybeSingle();
      if (!cancelled) {
        const admin = Boolean(data);
        setCanEdit(admin);
        if (!admin) setEditing(false);
      }
    };

    void check();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => void check());

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <EditModeContext.Provider value={{ canEdit, editing, toggle: () => setEditing((v) => !v) }}>
      {children}
    </EditModeContext.Provider>
  );
}
