import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export const BackToERPButton = () => (
  <Link
    to="/admin/erp"
    className="fixed bottom-6 left-6 z-40 flex items-center gap-2 px-4 py-2 bg-card/80 backdrop-blur border border-border/40 rounded-full text-xs hover:bg-card transition shadow-lg"
  >
    <ArrowLeft className="w-3.5 h-3.5" /> Back to ERP
  </Link>
);
