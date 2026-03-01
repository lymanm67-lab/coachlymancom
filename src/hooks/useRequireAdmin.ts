import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export function useRequireAdmin() {
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;

    const check = async (sessionFromEvent?: Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"] | null) => {
      setChecking(true);

      const session =
        sessionFromEvent ??
        (await supabase.auth.getSession()).data.session;

      if (cancelled) return;

      if (!session) {
        setIsAdmin(false);
        setChecking(false);
        toast({ title: "Please sign in", variant: "destructive" });
        navigate("/login", { replace: true });
        return;
      }

      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();

      if (cancelled) return;

      if (!data) {
        setIsAdmin(false);
        setChecking(false);
        toast({ title: "Admin access required", variant: "destructive" });
        navigate("/", { replace: true });
        return;
      }

      setIsAdmin(true);
      setChecking(false);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void check(session);
    });

    void check();

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate, toast]);

  return { checking, isAdmin };
}
