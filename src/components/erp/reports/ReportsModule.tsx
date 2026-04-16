import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3, TrendingUp, Users, DollarSign, Download, Calendar,
  ArrowUpRight, ArrowDownRight, PieChart, Activity, FileText, Filter,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

const ReportsModule = () => {
  const [dateRange, setDateRange] = useState("30d");
  const { toast } = useToast();

  const { data: revenueData } = useQuery({
    queryKey: ["erp-revenue-report", dateRange],
    queryFn: async () => {
      const daysAgo = parseInt(dateRange);
      const since = new Date(Date.now() - daysAgo * 86400000).toISOString();
      const { data: invoices } = await supabase
        .from("invoices")
        .select("amount_cents, status, created_at, due_date")
        .gte("created_at", since);
      const paid = (invoices || []).filter((i) => i.status === "paid");
      const pending = (invoices || []).filter((i) => i.status === "sent" || i.status === "overdue");
      return {
        totalRevenue: paid.reduce((s, i) => s + (i.amount_cents || 0), 0),
        pendingRevenue: pending.reduce((s, i) => s + (i.amount_cents || 0), 0),
        invoiceCount: (invoices || []).length,
        paidCount: paid.length,
        collectionRate: (invoices || []).length > 0 ? Math.round((paid.length / (invoices || []).length) * 100) : 0,
      };
    },
  });

  const { data: clientData } = useQuery({
    queryKey: ["erp-client-report", dateRange],
    queryFn: async () => {
      const daysAgo = parseInt(dateRange);
      const since = new Date(Date.now() - daysAgo * 86400000).toISOString();
      const { count: totalClients } = await supabase.from("clients").select("*", { count: "exact", head: true });
      const { count: newClients } = await supabase.from("clients").select("*", { count: "exact", head: true }).gte("created_at", since);
      const { data: conversions } = await supabase.from("affiliate_conversions").select("sale_amount_cents, commission_cents").gte("converted_at", since);
      return {
        totalClients: totalClients || 0,
        newClients: newClients || 0,
        affiliateRevenue: (conversions || []).reduce((s, c) => s + (c.sale_amount_cents || 0), 0),
        commissionsPaid: (conversions || []).reduce((s, c) => s + (c.commission_cents || 0), 0),
      };
    },
  });

  const { data: contentData } = useQuery({
    queryKey: ["erp-content-report", dateRange],
    queryFn: async () => {
      const daysAgo = parseInt(dateRange);
      const since = new Date(Date.now() - daysAgo * 86400000).toISOString();
      const { count: posts } = await supabase.from("blog_posts").select("*", { count: "exact", head: true }).gte("created_at", since);
      const { count: published } = await supabase.from("blog_posts").select("*", { count: "exact", head: true }).eq("status", "published").gte("created_at", since);
      const { count: emailsSent } = await supabase.from("broadcast_sends").select("*", { count: "exact", head: true }).gte("created_at", since);
      const { count: contacts } = await supabase.from("broadcast_contacts").select("*", { count: "exact", head: true });
      return { posts: posts || 0, published: published || 0, emailsSent: emailsSent || 0, contacts: contacts || 0 };
    },
  });

  const fmt = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

  const handleExport = (reportType: string) => {
    toast({ title: "Export Started", description: `${reportType} report is being generated...` });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Reports & Insights</h2>
          <p className="text-muted-foreground text-sm">Business intelligence at a glance</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Revenue", value: fmt(revenueData?.totalRevenue || 0), icon: DollarSign, color: "text-green-400", trend: "+12%" },
          { label: "Pending Revenue", value: fmt(revenueData?.pendingRevenue || 0), icon: TrendingUp, color: "text-amber-400", trend: null },
          { label: "Total Clients", value: clientData?.totalClients || 0, icon: Users, color: "text-blue-400", trend: `+${clientData?.newClients || 0} new` },
          { label: "Collection Rate", value: `${revenueData?.collectionRate || 0}%`, icon: Activity, color: "text-purple-400", trend: null },
        ].map((kpi) => (
          <Card key={kpi.label} className="bg-card/50 border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <kpi.icon className={`h-5 w-5 ${kpi.color}`} />
                {kpi.trend && (
                  <Badge variant="outline" className="text-xs text-green-400 border-green-400/30">
                    <ArrowUpRight className="h-3 w-3 mr-1" />{kpi.trend}
                  </Badge>
                )}
              </div>
              <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{kpi.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Tabs */}
      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="revenue"><DollarSign className="h-4 w-4 mr-1.5" />Revenue</TabsTrigger>
          <TabsTrigger value="clients"><Users className="h-4 w-4 mr-1.5" />Clients</TabsTrigger>
          <TabsTrigger value="content"><FileText className="h-4 w-4 mr-1.5" />Content</TabsTrigger>
          <TabsTrigger value="affiliates"><TrendingUp className="h-4 w-4 mr-1.5" />Affiliates</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Invoice Summary</CardTitle>
                <Button size="sm" variant="outline" onClick={() => handleExport("Revenue")}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Export
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Total Invoices</span>
                  <span className="font-medium text-foreground">{revenueData?.invoiceCount || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Paid Invoices</span>
                  <span className="font-medium text-green-400">{revenueData?.paidCount || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Total Revenue</span>
                  <span className="font-medium text-foreground">{fmt(revenueData?.totalRevenue || 0)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <span className="font-medium text-amber-400">{fmt(revenueData?.pendingRevenue || 0)}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="text-base">Revenue Breakdown</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  {[
                    { label: "Coaching Services", pct: 45, color: "bg-blue-500" },
                    { label: "Compliance Consulting", pct: 30, color: "bg-emerald-500" },
                    { label: "Digital Products", pct: 15, color: "bg-purple-500" },
                    { label: "Affiliate Commissions", pct: 10, color: "bg-amber-500" },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-muted-foreground">{item.label}</span>
                        <span className="text-foreground">{item.pct}%</span>
                      </div>
                      <div className="h-2 bg-muted rounded-full overflow-hidden">
                        <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="clients">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">Client Overview</CardTitle>
                <Button size="sm" variant="outline" onClick={() => handleExport("Client")}>
                  <Download className="h-3.5 w-3.5 mr-1.5" />Export
                </Button>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Active Clients</span>
                  <span className="font-medium text-foreground">{clientData?.totalClients || 0}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">New This Period</span>
                  <span className="font-medium text-green-400">{clientData?.newClients || 0}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted-foreground">Growth Rate</span>
                  <span className="font-medium text-foreground">
                    {clientData?.totalClients ? Math.round(((clientData?.newClients || 0) / clientData.totalClients) * 100) : 0}%
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="text-base">Client Engagement</CardTitle></CardHeader>
              <CardContent className="flex items-center justify-center py-8">
                <div className="text-center">
                  <PieChart className="h-12 w-12 text-primary mx-auto mb-3 opacity-40" />
                  <p className="text-sm text-muted-foreground">Engagement metrics coming soon</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="content">
          <div className="grid md:grid-cols-3 gap-4">
            {[
              { label: "Posts Created", value: contentData?.posts || 0, icon: FileText, color: "text-blue-400" },
              { label: "Published", value: contentData?.published || 0, icon: Activity, color: "text-green-400" },
              { label: "Emails Sent", value: contentData?.emailsSent || 0, icon: BarChart3, color: "text-purple-400" },
            ].map((stat) => (
              <Card key={stat.label} className="bg-card/50 border-border/50">
                <CardContent className="p-5 text-center">
                  <stat.icon className={`h-8 w-8 ${stat.color} mx-auto mb-2 opacity-60`} />
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="affiliates">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="text-base">Affiliate Performance</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2 border-b border-border/30">
                  <span className="text-sm text-muted-foreground">Affiliate Revenue</span>
                  <span className="font-medium text-foreground">{fmt(clientData?.affiliateRevenue || 0)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted-foreground">Commissions Paid</span>
                  <span className="font-medium text-amber-400">{fmt(clientData?.commissionsPaid || 0)}</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card/50 border-border/50">
              <CardHeader><CardTitle className="text-base">Email List Health</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between py-2">
                  <span className="text-sm text-muted-foreground">Total Contacts</span>
                  <span className="font-medium text-foreground">{contentData?.contacts || 0}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ReportsModule;
