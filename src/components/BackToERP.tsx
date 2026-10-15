import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ArrowLeft, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const BackToERP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!data);
    };
    check();
  }, []);

  const hiddenPaths = ["/admin/erp", "/login", "/"];
  // Full-screen slide views (present, presenter, print, public deck) must stay distraction-free.
  const fullscreenView = /^\/admin\/slides\/[^/]+\/(present|presenter|print)$/.test(location.pathname) || location.pathname.startsWith("/d/");
  if (!isAdmin || fullscreenView || hiddenPaths.includes(location.pathname)) return null;

  return (
    <div className="fixed top-20 left-4 z-50">
      <Button
        size="sm"
        variant="secondary"
        className="shadow-lg gap-2 text-xs font-semibold"
        onClick={() => navigate("/admin/erp")}
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <Layers className="w-3.5 h-3.5" />
        ERP
      </Button>
    </div>
  );
};

export default BackToERP;
