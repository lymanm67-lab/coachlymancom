import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Copy, Send, Trash2, FileSignature } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

// We lazy-load the full AdminAgreements page in composer mode
import AdminAgreementsPage from "@/pages/AdminAgreements";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  signed: "bg-emerald-500/20 text-emerald-400",
};

const AgreementsTab = () => {
  // Render the existing AdminAgreements page which already has its own composer logic
  return <AdminAgreementsPage embedded />;
};

export default AgreementsTab;
