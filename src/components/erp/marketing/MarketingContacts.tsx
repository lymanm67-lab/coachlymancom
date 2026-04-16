import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Contact {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  status: string | null;
  tags: string[] | null;
  created_at: string;
}

const MarketingContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_contacts")
        .select("id, email, first_name, last_name, status, tags, created_at")
        .order("created_at", { ascending: false })
        .limit(100);
      setContacts((data as Contact[]) || []);
      setLoading(false);
    })();
  }, []);

  const filtered = contacts.filter(c => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.email.toLowerCase().includes(q) || c.first_name?.toLowerCase().includes(q) || c.last_name?.toLowerCase().includes(q);
  });

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <p className="text-xs text-muted-foreground ml-auto">{filtered.length} contacts</p>
      </div>

      {filtered.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No contacts found.</CardContent></Card>
      ) : (
        <div className="grid gap-2">
          {filtered.map(c => (
            <Card key={c.id}>
              <CardContent className="py-3 flex items-center gap-3">
                <User className="w-6 h-6 text-muted-foreground/40 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">
                    {c.first_name || c.last_name ? `${c.first_name || ""} ${c.last_name || ""}`.trim() : c.email}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{c.email}</p>
                </div>
                {c.status && <Badge variant="outline" className="text-[10px]">{c.status}</Badge>}
                {c.tags?.slice(0, 2).map(t => <Badge key={t} variant="secondary" className="text-[10px]">{t}</Badge>)}
                <span className="text-[10px] text-muted-foreground shrink-0">{new Date(c.created_at).toLocaleDateString()}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default MarketingContacts;
