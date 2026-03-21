import { useCampaigns } from "../marketing/hooks";
import { Link } from "react-router-dom";
import { Plus, ArrowRight, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const CampaignsList = () => {
  const { data: campaigns, isLoading } = useCampaigns();

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Campaigns</h1>
          <p className="text-sm text-muted-foreground mt-1">All marketing campaigns and their status</p>
        </div>
        <Link to="/admin/marketing/campaigns/new">
          <Button className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2">
            <Plus className="w-4 h-4" /> New Campaign
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : !campaigns?.length ? (
        <div className="text-center py-16 border border-dashed border-border rounded-xl">
          <p className="text-muted-foreground">No campaigns yet. Create your first one!</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {campaigns.map((c) => (
            <Link key={c.id} to={`/admin/marketing/campaigns/${c.id}`} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:border-accent/30 transition-all group">
              <div className="flex-1 min-w-0">
                <p className="font-heading text-sm font-bold text-foreground">{c.campaign_name}</p>
                <p className="text-xs text-muted-foreground">{c.brand} · {c.offer_type || "No offer type"} · Step {c.current_step}/8</p>
              </div>
              <span className="text-xs font-medium text-muted-foreground capitalize px-2 py-1 rounded-full bg-muted">{c.status.replace("_", " ")}</span>
              <ArrowRight className="w-4 h-4 text-muted-foreground/30 group-hover:text-accent transition-colors" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default CampaignsList;
