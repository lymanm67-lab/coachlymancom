import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, FileSignature } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Agreement {
  id: string;
  title: string;
  status: string;
  created_at: string;
  signed_at: string | null;
  valid_until: string | null;
  signer_name: string | null;
}

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  signed: "bg-emerald-500/20 text-emerald-400",
  expired: "bg-red-500/20 text-red-400",
};

const AgreementsTracker = () => {
  const [agreements, setAgreements] = useState<Agreement[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("agreements")
        .select("id, title, status, created_at, signed_at, valid_until, signer_name")
        .order("created_at", { ascending: false });
      setAgreements((data as Agreement[]) || []);
      setLoading(false);
    })();
  }, []);

  const filtered = agreements.filter(a =>
    !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.signer_name?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Search agreements..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No agreements found. Create agreements from the Documents hub.</CardContent></Card>
      ) : (
        <div className="grid gap-3">
          {filtered.map(a => (
            <Card key={a.id}>
              <CardContent className="py-4 flex items-center gap-4">
                <FileSignature className="w-8 h-8 text-muted-foreground/40 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm truncate">{a.title}</h3>
                    <Badge className={`text-[10px] ${statusColors[a.status] || ""}`}>{a.status}</Badge>
                  </div>
                  <div className="flex gap-3 mt-1.5 text-[10px] text-muted-foreground">
                    {a.signer_name && <span>Signer: {a.signer_name}</span>}
                    {a.signed_at && <span>Signed: {new Date(a.signed_at).toLocaleDateString()}</span>}
                    {a.valid_until && <span>Valid until: {a.valid_until}</span>}
                    <span>Created: {new Date(a.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AgreementsTracker;
