import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Megaphone } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Campaign {
  id: string;
  name: string;
  status: string;
  campaign_type: string | null;
  subject: string | null;
  created_at: string;
  scheduled_at: string | null;
  total_sent: number | null;
  total_opens: number | null;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  active: "bg-emerald-500/20 text-emerald-400",
  scheduled: "bg-blue-500/20 text-blue-400",
  paused: "bg-amber-500/20 text-amber-400",
  completed: "bg-primary/20 text-primary",
  archived: "bg-muted text-muted-foreground",
};

const MarketingCampaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_campaigns")
        .select("id, name, status, campaign_type, subject, created_at, scheduled_at, total_sent, total_opens")
        .order("created_at", { ascending: false })
        .limit(100);
      setCampaigns((data as Campaign[]) || []);
      setLoading(false);
    })();
  }, []);

  const filtered = campaigns.filter(c => {
    if (filter !== "all" && c.status !== filter) return false;
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search campaigns..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No campaigns found.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map(c => (
            <Card key={c.id}>
              <CardContent className="py-4 flex items-center gap-4">
                <Megaphone className="w-8 h-8 text-muted-foreground/40 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">{c.name}</h3>
                    <Badge className={`text-[10px] ${statusColors[c.status] || ""}`}>{c.status}</Badge>
                    {c.campaign_type && <Badge variant="outline" className="text-[10px]">{c.campaign_type}</Badge>}
                  </div>
                  {c.subject && <p className="text-xs text-muted-foreground mt-1 truncate">{c.subject}</p>}
                  <div className="flex gap-3 mt-1.5 text-[10px] text-muted-foreground">
                    <span>Created: {new Date(c.created_at).toLocaleDateString()}</span>
                    {c.scheduled_at && <span>Scheduled: {new Date(c.scheduled_at).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  {c.total_sent != null && <p className="text-xs text-muted-foreground">{c.total_sent} sent</p>}
                  {c.total_opens != null && <p className="text-xs text-muted-foreground">{c.total_opens} opens</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketingCampaigns;
