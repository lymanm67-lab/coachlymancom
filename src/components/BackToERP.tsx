import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

const BackToERP = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Hide on the ERP page itself, login, and the homepage
  const hiddenPaths = ["/admin/erp", "/login", "/"];
  if (hiddenPaths.includes(location.pathname)) return null;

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
