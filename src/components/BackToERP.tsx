import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Floating "Back to ERP" button shown on any page navigated from the ERP Control Center.
 * Uses React Router location state { fromERP: true } to determine visibility.
 */
const BackToERP = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fromERP = (location.state as any)?.fromERP === true;

  if (!fromERP) return null;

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
        ERP Control Center
      </Button>
    </div>
  );
};

export default BackToERP;
