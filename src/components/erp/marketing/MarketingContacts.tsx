import { useEffect, useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, User, ShieldCheck, ShieldAlert, ShieldX, HelpCircle, Tag, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EmailConfidenceRing } from "@/components/marketing/research/EmailConfidenceRing";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";

interface Contact {
  id: string;
  email: string;
  name: string | null;
  agency_name: string | null;
  status: string | null;
  tags: string[] | null;
  created_at: string;
}

interface Validation {
  email_status: string | null;
  email_confidence: number | null;
  source: string | null;
}

function emailBadge(status?: string | null) {
  if (!status) return null;
  if (status === "verified_deliverable" || status === "verified")
    return <Badge className="gap-1 bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-[10px]"><ShieldCheck className="w-2.5 h-2.5" /> deliverable</Badge>;
  if (status === "catchall")
    return <Badge className="gap-1 bg-cyan-500/15 text-cyan-400 border-cyan-500/30 text-[10px]"><ShieldAlert className="w-2.5 h-2.5" /> catch-all</Badge>;
  if (status === "disposable" || status === "invalid")
    return <Badge className="gap-1 bg-red-500/15 text-red-400 border-red-500/30 text-[10px]"><ShieldX className="w-2.5 h-2.5" /> {status}</Badge>;
  if (status === "guessed" || status === "unverified")
    return <Badge variant="outline" className="gap-1 text-yellow-400 border-yellow-500/30 text-[10px]"><HelpCircle className="w-2.5 h-2.5" /> {status}</Badge>;
  return null;
}

const MarketingContacts = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [validations, setValidations] = useState<Record<string, Validation>>({});
  const [search, setSearch] = useState("");
  const [tier, setTier] = useState<"all" | "deliverable" | "risky" | "unverified">("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "name" | "tag">("recent");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("broadcast_contacts")
        .select("id, email, name, agency_name, status, tags, created_at")
        .order("created_at", { ascending: false })
        .limit(1000);
      const list = (data as Contact[]) || [];
      setContacts(list);

      const emails = list.map(c => c.email).filter(Boolean);
      if (emails.length) {
        const { data: vData } = await supabase
          .from("prospect_results")
          .select("email, email_status, email_confidence, source")
          .in("email", emails);
        const map: Record<string, Validation> = {};
        (vData || []).forEach((v: any) => {
          if (!v.email) return;
          const key = v.email.toLowerCase();
          // keep highest-confidence record per email
          if (!map[key] || (v.email_confidence ?? 0) > (map[key].email_confidence ?? 0)) {
            map[key] = { email_status: v.email_status, email_confidence: v.email_confidence, source: v.source };
          }
        });
        setValidations(map);
      }
      setLoading(false);
    })();
  }, []);

  const enriched = useMemo(() => contacts.map(c => ({
    ...c,
    validation: validations[c.email.toLowerCase()] ?? null,
  })), [contacts, validations]);

  const filtered = enriched.filter(c => {
    if (search) {
      const q = search.toLowerCase();
      const match = c.email.toLowerCase().includes(q) || c.name?.toLowerCase().includes(q) || c.agency_name?.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (selectedTags.length > 0) {
      const ctags = c.tags ?? [];
      if (!selectedTags.every(t => ctags.includes(t))) return false;
    }
    if (tier === "all") return true;
    const conf = c.validation?.email_confidence ?? null;
    if (tier === "deliverable") return conf != null && conf >= 90;
    if (tier === "risky") return conf != null && conf < 65;
    if (tier === "unverified") return conf == null;
    return true;
  });

  const sorted = useMemo(() => {
    const arr = [...filtered];
    if (sortBy === "recent") arr.sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at));
    else if (sortBy === "oldest") arr.sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    else if (sortBy === "name") arr.sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email));
    else if (sortBy === "tag") arr.sort((a, b) => (a.tags?.[0] ?? "zzz").localeCompare(b.tags?.[0] ?? "zzz"));
    return arr;
  }, [filtered, sortBy]);

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    enriched.forEach(c => (c.tags ?? []).forEach(t => counts.set(t, (counts.get(t) ?? 0) + 1)));
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [enriched]);

  const counts = useMemo(() => {
    let deliverable = 0, risky = 0, unverified = 0;
    enriched.forEach(c => {
      const conf = c.validation?.email_confidence;
      if (conf == null) unverified++;
      else if (conf >= 90) deliverable++;
      else if (conf < 65) risky++;
    });
    return { deliverable, risky, unverified };
  }, [enriched]);

  if (loading) return <div className="text-center py-12 text-muted-foreground text-sm">Loading...</div>;

  const tierBtn = (key: typeof tier, label: string, count?: number, color?: string) => (
    <button
      onClick={() => setTier(key)}
      className={`text-[10px] px-2 py-1 rounded border transition-colors ${
        tier === key ? "bg-primary/15 border-primary/40 text-primary" : "border-border text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}{count != null && <span className={`ml-1 ${color ?? ""}`}>{count}</span>}
    </button>
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search contacts..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex items-center gap-1">
          {tierBtn("all", "All", enriched.length)}
          {tierBtn("deliverable", "✓ Deliverable", counts.deliverable, "text-emerald-400")}
          {tierBtn("risky", "⚠ Risky", counts.risky, "text-red-400")}
          {tierBtn("unverified", "? Unverified", counts.unverified, "text-muted-foreground")}
        </div>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 text-[10px] gap-1">
              <Tag className="w-3 h-3" />
              Tags{selectedTags.length > 0 && <span className="text-primary">· {selectedTags.length}</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-3" align="start">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[11px] font-medium text-muted-foreground">Filter by tag</p>
              {selectedTags.length > 0 && (
                <button onClick={() => setSelectedTags([])} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-64 overflow-y-auto">
              {allTags.length === 0 && <p className="text-[10px] text-muted-foreground">No tags yet.</p>}
              {allTags.map(([tag, n]) => {
                const active = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => setSelectedTags(s => active ? s.filter(t => t !== tag) : [...s, tag])}
                    className={`text-[10px] px-2 py-1 rounded-full border transition-colors ${
                      active ? "bg-primary/15 border-primary/40 text-primary" : "border-border text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tag} <span className="opacity-60">{n}</span>
                  </button>
                );
              })}
            </div>
          </PopoverContent>
        </Popover>

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value as typeof sortBy)}
          className="h-7 text-[10px] rounded border border-border bg-background px-2 text-foreground"
        >
          <option value="recent">Sort: Recent</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="name">Sort: Name</option>
          <option value="tag">Sort: Tag</option>
        </select>

        <p className="text-xs text-muted-foreground ml-auto">{sorted.length} shown</p>
      </div>

      {selectedTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedTags.map(t => (
            <Badge key={t} variant="secondary" className="text-[10px] gap-1">
              {t}
              <button onClick={() => setSelectedTags(s => s.filter(x => x !== t))} className="hover:text-foreground">
                <X className="w-2.5 h-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {sorted.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground text-sm">No contacts found.</CardContent></Card>
      ) : (
        <div className="grid gap-2">
          {filtered.map(c => (
            <Card key={c.id}>
              <CardContent className="py-3 flex items-center gap-3">
                {c.validation?.email_confidence != null ? (
                  <EmailConfidenceRing confidence={c.validation.email_confidence} size={32} />
                ) : (
                  <User className="w-6 h-6 text-muted-foreground/40 shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">
                    {c.name || c.email}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{c.email}{c.agency_name ? ` · ${c.agency_name}` : ""}</p>
                </div>
                {emailBadge(c.validation?.email_status)}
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
