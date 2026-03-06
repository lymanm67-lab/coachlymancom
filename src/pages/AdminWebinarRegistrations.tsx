import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import Header from "@/components/Header";
import Breadcrumbs from "@/components/Breadcrumbs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Download, Search, Users, Calendar, Building2, Filter, Mail, Phone, MapPin, Clock, X } from "lucide-react";
import { format } from "date-fns";

const REVENUE_OPTIONS = ["All", "Under $250,000", "$250,000 – $500,000", "$500,000 – $1,000,000", "$1,000,000 – $3,000,000", "$3,000,000+"];

const AdminWebinarRegistrations = () => {
  const { isAdmin, checking: authLoading } = useRequireAdmin();
  const [search, setSearch] = useState("");
  const [revenueFilter, setRevenueFilter] = useState("All");
  const [selected, setSelected] = useState<any>(null);

  const { data: registrations = [], isLoading } = useQuery({
    queryKey: ["webinar-registrations"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("webinar_registrations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Array<{
        id: string;
        first_name: string;
        last_name: string;
        agency_name: string;
        email: string;
        phone: string;
        clients_served: string;
        revenue_range: string;
        biggest_challenge: string;
        created_at: string;
      }>;
    },
    enabled: isAdmin,
  });

  const filtered = registrations.filter((r) => {
    const q = search.toLowerCase();
    const matchesSearch = !q || `${r.first_name} ${r.last_name} ${r.agency_name} ${r.email}`.toLowerCase().includes(q);
    const matchesRevenue = revenueFilter === "All" || r.revenue_range === revenueFilter;
    return matchesSearch && matchesRevenue;
  });

  const exportCSV = () => {
    const headers = ["First Name", "Last Name", "Agency", "Email", "Phone", "Clients Served", "Revenue Range", "Biggest Challenge", "Registered"];
    const rows = filtered.map((r) => [
      r.first_name, r.last_name, r.agency_name, r.email, r.phone,
      r.clients_served, r.revenue_range, `"${r.biggest_challenge.replace(/"/g, '""')}"`,
      format(new Date(r.created_at), "yyyy-MM-dd HH:mm"),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `webinar-registrations-${format(new Date(), "yyyy-MM-dd")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" /></div>;
  }

  if (!isAdmin) return null;

  return (
    <>
      <Helmet>
        <title>Webinar Registrations | Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Header />
      <Breadcrumbs items={[{ label: "Admin", href: "/admin" }, { label: "Webinar Registrations" }]} />

      <main className="min-h-screen bg-background py-8">
        <div className="container mx-auto px-4 max-w-7xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-heading text-3xl font-bold text-foreground">Webinar Registrations</h1>
              <p className="text-muted-foreground text-sm mt-1">DODD Agency Compliance Training leads</p>
            </div>
            <Button onClick={exportCSV} variant="outline" disabled={filtered.length === 0}>
              <Download className="w-4 h-4 mr-2" /> Export CSV ({filtered.length})
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center"><Users className="w-5 h-5 text-accent" /></div>
                <div><p className="text-2xl font-bold text-foreground">{registrations.length}</p><p className="text-xs text-muted-foreground">Total Leads</p></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center"><Building2 className="w-5 h-5 text-accent" /></div>
                <div><p className="text-2xl font-bold text-foreground">{new Set(registrations.map((r) => r.agency_name)).size}</p><p className="text-xs text-muted-foreground">Unique Agencies</p></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center"><Calendar className="w-5 h-5 text-accent" /></div>
                <div><p className="text-2xl font-bold text-foreground">{registrations.filter((r) => new Date(r.created_at) > new Date(Date.now() - 7 * 86400000)).length}</p><p className="text-xs text-muted-foreground">This Week</p></div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-accent/15 flex items-center justify-center"><Filter className="w-5 h-5 text-accent" /></div>
                <div><p className="text-2xl font-bold text-foreground">{registrations.filter((r) => r.revenue_range === "$1,000,000 – $3,000,000" || r.revenue_range === "$3,000,000+").length}</p><p className="text-xs text-muted-foreground">$1M+ Agencies</p></div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search name, agency, or email..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10" />
            </div>
            <Select value={revenueFilter} onValueChange={setRevenueFilter}>
              <SelectTrigger className="w-full sm:w-[220px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                {REVENUE_OPTIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-16"><div className="w-6 h-6 border-2 border-accent border-t-transparent rounded-full animate-spin" /></div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-16 text-muted-foreground">
                  <Users className="w-10 h-10 mx-auto mb-3 opacity-40" />
                  <p className="font-semibold">No registrations found</p>
                  <p className="text-sm mt-1">Registrations will appear here as leads come in.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Agency</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Clients</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead className="min-w-[200px]">Challenge</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((r) => (
                        <TableRow key={r.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelected(r)}>
                          <TableCell className="font-medium whitespace-nowrap">{r.first_name} {r.last_name}</TableCell>
                          <TableCell className="whitespace-nowrap">{r.agency_name}</TableCell>
                          <TableCell>
                            <div className="text-sm">{r.email}</div>
                            <div className="text-xs text-muted-foreground">{r.phone}</div>
                          </TableCell>
                          <TableCell>{r.clients_served}</TableCell>
                          <TableCell>
                            <Badge variant={r.revenue_range.includes("1,000,000") || r.revenue_range.includes("3,000,000") ? "default" : "secondary"} className="whitespace-nowrap text-xs">
                              {r.revenue_range}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-sm max-w-[250px] truncate" title={r.biggest_challenge}>{r.biggest_challenge}</TableCell>
                          <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{format(new Date(r.created_at), "MMM d, yyyy")}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Detail Drawer */}
      <Sheet open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent className="sm:max-w-md overflow-y-auto">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle className="font-heading text-xl">
                  {selected.first_name} {selected.last_name}
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6 space-y-6">
                {/* Agency */}
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Agency</p>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-accent" />
                    <span className="font-medium text-foreground">{selected.agency_name}</span>
                  </div>
                </div>

                {/* Contact */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Contact</p>
                  <div className="space-y-2">
                    <a href={`mailto:${selected.email}`} className="flex items-center gap-2 text-sm text-foreground hover:text-accent transition-colors">
                      <Mail className="w-4 h-4 text-muted-foreground" />
                      {selected.email}
                    </a>
                    <a href={`tel:${selected.phone}`} className="flex items-center gap-2 text-sm text-foreground hover:text-accent transition-colors">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      {selected.phone}
                    </a>
                  </div>
                </div>

                {/* Business Details */}
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Business Details</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Clients Served</p>
                      <p className="text-lg font-bold text-foreground">{selected.clients_served}</p>
                    </div>
                    <div className="bg-muted/50 rounded-lg p-3">
                      <p className="text-xs text-muted-foreground">Revenue</p>
                      <Badge variant="default" className="mt-1 text-xs">{selected.revenue_range}</Badge>
                    </div>
                  </div>
                </div>

                {/* Challenge */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Biggest Compliance Challenge</p>
                  <div className="bg-muted/30 border border-border rounded-lg p-4">
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{selected.biggest_challenge}</p>
                  </div>
                </div>

                {/* Registered Date */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t border-border">
                  <Clock className="w-4 h-4" />
                  Registered {format(new Date(selected.created_at), "MMMM d, yyyy 'at' h:mm a")}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
};

export default AdminWebinarRegistrations;
