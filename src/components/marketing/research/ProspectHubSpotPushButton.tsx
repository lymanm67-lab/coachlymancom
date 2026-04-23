import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Upload } from "lucide-react";
import type { ProspectResult } from "./ProspectResultsTable";

interface Props {
  prospects: ProspectResult[];
  label?: string;
  size?: "sm" | "default";
}

export function ProspectHubSpotPushButton({ prospects, label = "Push to HubSpot", size = "sm" }: Props) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const eligible = prospects.filter((p) => p.email);

  const push = async () => {
    if (!eligible.length) {
      toast({ title: "No emails to push", description: "Find emails first.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("prospect-hubspot-push", {
        body: { prospects: eligible },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast({
        title: `Pushed ${data.pushed}/${data.total} to HubSpot`,
        description: data.pushed < data.total ? "Some failed — check log." : "All contacts created/updated.",
      });
    } catch (e) {
      toast({ title: "HubSpot push failed", description: e instanceof Error ? e.message : "Unknown error", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size={size} variant="outline" onClick={push} disabled={loading || !eligible.length}>
      {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
      {label} {eligible.length ? `(${eligible.length})` : ""}
    </Button>
  );
}
