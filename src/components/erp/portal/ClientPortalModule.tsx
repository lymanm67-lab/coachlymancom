import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Users, FileText, DollarSign, MessageSquare, CheckCircle2,
  Clock, AlertCircle, Send, ExternalLink, Eye, Search,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const ClientPortalModule = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: clients } = useQuery({
    queryKey: ["erp-portal-clients"],
    queryFn: async () => {
      const { data } = await supabase.from("clients").select("*").order("created_at", { ascending: false }).limit(50);
      return data || [];
    },
  });

  const { data: invoices } = useQuery({
    queryKey: ["erp-portal-invoices"],
    queryFn: async () => {
      const { data } = await supabase.from("invoices").select("*, clients(company, name)").order("created_at", { ascending: false }).limit(20);
      return data || [];
    },
  });

  const { data: agreements } = useQuery({
    queryKey: ["erp-portal-agreements"],
    queryFn: async () => {
      const { data } = await supabase.from("agreements").select("id, title, status, signed_at, created_at, clients(company, name)").order("created_at", { ascending: false }).limit(20);
      return data || [];
    },
  });

  const filteredClients = (clients || []).filter(
    (c: any) => !searchTerm || c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || c.company?.toLowerCase().includes(searchTerm.toLowerCase()) || c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fmt = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  const statusColor = (status: string) => {
    switch (status) {
      case "paid": case "signed": case "active": return "bg-green-500/20 text-green-400 border-green-500/30";
      case "sent": case "viewed": case "pending": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "overdue": case "expired": return "bg-red-500/20 text-red-400 border-red-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground">Client Portal</h2>
        <p className="text-muted-foreground text-sm">Manage client relationships, documents, and communications</p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Clients", value: clients?.length || 0, icon: Users, color: "text-blue-400" },
          { label: "Pending Invoices", value: (invoices || []).filter((i: any) => i.status === "sent").length, icon: Clock, color: "text-amber-400" },
          { label: "Signed Agreements", value: (agreements || []).filter((a: any) => a.status === "signed").length, icon: CheckCircle2, color: "text-green-400" },
          { label: "Overdue Items", value: (invoices || []).filter((i: any) => i.status === "overdue").length, icon: AlertCircle, color: "text-red-400" },
        ].map((s) => (
          <Card key={s.label} className="bg-card/50 border-border/50">
            <CardContent className="p-4 flex items-center gap-3">
              <s.icon className={`h-5 w-5 ${s.color}`} />
              <div>
                <div className="text-xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground">{s.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="clients" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="clients"><Users className="h-4 w-4 mr-1.5" />Clients</TabsTrigger>
          <TabsTrigger value="invoices"><DollarSign className="h-4 w-4 mr-1.5" />Invoices</TabsTrigger>
          <TabsTrigger value="documents"><FileText className="h-4 w-4 mr-1.5" />Documents</TabsTrigger>
          <TabsTrigger value="messages"><MessageSquare className="h-4 w-4 mr-1.5" />Messages</TabsTrigger>
        </TabsList>

        {/* Clients */}
        <TabsContent value="clients">
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search clients..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {filteredClients.slice(0, 20).map((client: any) => (
                  <div key={client.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-semibold text-sm">
                        {(client.name || "?")[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground">{client.name}</div>
                        <div className="text-xs text-muted-foreground">{client.company || client.email}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className={statusColor(client.status || "active")}>
                      {client.status || "active"}
                    </Badge>
                  </div>
                ))}
                {filteredClients.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">No clients found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoices */}
        <TabsContent value="invoices">
          <Card className="bg-card/50 border-border/50">
            <CardHeader><CardTitle className="text-base">Recent Invoices</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {(invoices || []).map((inv: any) => (
                  <div key={inv.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <div className="text-sm font-medium text-foreground">
                        {inv.invoice_number || "Invoice"} — {(inv.clients as any)?.company || (inv.clients as any)?.name || "Client"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(inv.created_at).toLocaleDateString()} · {fmt(inv.total_cents || 0)}
                      </div>
                    </div>
                    <Badge variant="outline" className={statusColor(inv.status)}>{inv.status}</Badge>
                  </div>
                ))}
                {(!invoices || invoices.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-8">No invoices found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents */}
        <TabsContent value="documents">
          <Card className="bg-card/50 border-border/50">
            <CardHeader><CardTitle className="text-base">Agreements & Documents</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {(agreements || []).map((doc: any) => (
                  <div key={doc.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div>
                      <div className="text-sm font-medium text-foreground">{doc.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {(doc.clients as any)?.company || (doc.clients as any)?.name || ""} · {new Date(doc.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    <Badge variant="outline" className={statusColor(doc.status)}>{doc.status}</Badge>
                  </div>
                ))}
                {(!agreements || agreements.length === 0) && (
                  <p className="text-sm text-muted-foreground text-center py-8">No documents found</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Messages */}
        <TabsContent value="messages">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Client Messages</CardTitle>
              <CardDescription>Send direct messages to your clients</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-6 text-center rounded-lg border border-dashed border-border/50">
                <MessageSquare className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Client messaging hub</p>
                <p className="text-xs text-muted-foreground mt-1">Direct message threads with clients will appear here</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ClientPortalModule;
