import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, ShoppingCart, TrendingUp, Search, Plus, Download, BookOpen, Video, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DigitalProduct {
  id: string;
  name: string;
  type: "ebook" | "course" | "template" | "audio" | "membership";
  price: number;
  status: "active" | "draft" | "archived";
  totalSales: number;
  revenue: number;
  fulfillmentType: "instant" | "drip" | "manual";
  lastUpdated: string;
}

const mockProducts: DigitalProduct[] = [
  { id: "1", name: "Clarity Roadmap Workbook", type: "ebook", price: 27, status: "active", totalSales: 342, revenue: 9234, fulfillmentType: "instant", lastUpdated: "2026-04-10" },
  { id: "2", name: "Focus OS Mastery Course", type: "course", price: 197, status: "active", totalSales: 89, revenue: 17533, fulfillmentType: "drip", lastUpdated: "2026-04-08" },
  { id: "3", name: "Leadership Assessment Templates", type: "template", price: 37, status: "active", totalSales: 156, revenue: 5772, fulfillmentType: "instant", lastUpdated: "2026-03-20" },
  { id: "4", name: "Sacred Greeks Audio Series", type: "audio", price: 47, status: "active", totalSales: 78, revenue: 3666, fulfillmentType: "instant", lastUpdated: "2026-04-01" },
  { id: "5", name: "FDCA Membership", type: "membership", price: 97, status: "active", totalSales: 45, revenue: 4365, fulfillmentType: "drip", lastUpdated: "2026-04-15" },
  { id: "6", name: "Cold Lead Conversion Playbook", type: "ebook", price: 19, status: "draft", totalSales: 0, revenue: 0, fulfillmentType: "instant", lastUpdated: "2026-04-12" },
];

interface FulfillmentLog {
  id: string;
  productName: string;
  customerEmail: string;
  deliveredAt: string;
  status: "delivered" | "pending" | "failed";
}

const mockFulfillments: FulfillmentLog[] = [
  { id: "f1", productName: "Clarity Roadmap Workbook", customerEmail: "john@example.com", deliveredAt: "2026-04-15 10:32", status: "delivered" },
  { id: "f2", productName: "Focus OS Mastery Course", customerEmail: "lisa@agency.co", deliveredAt: "2026-04-15 09:15", status: "delivered" },
  { id: "f3", productName: "Leadership Assessment Templates", customerEmail: "mike@biz.com", deliveredAt: "2026-04-14 16:45", status: "delivered" },
  { id: "f4", productName: "Sacred Greeks Audio Series", customerEmail: "sara@faith.org", deliveredAt: "2026-04-14 14:20", status: "pending" },
  { id: "f5", productName: "FDCA Membership", customerEmail: "tom@dodd.com", deliveredAt: "2026-04-13 11:00", status: "failed" },
];

const typeIcon = (t: string) => {
  if (t === "ebook") return <BookOpen className="w-4 h-4 text-sky-400" />;
  if (t === "course") return <Video className="w-4 h-4 text-violet-400" />;
  if (t === "audio") return <Download className="w-4 h-4 text-emerald-400" />;
  if (t === "template") return <FileText className="w-4 h-4 text-amber-400" />;
  return <Package className="w-4 h-4 text-primary" />;
};

const InventoryModule = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("catalog");
  const { toast } = useToast();

  const filtered = mockProducts.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = mockProducts.reduce((s, p) => s + p.revenue, 0);
  const totalSales = mockProducts.reduce((s, p) => s + p.totalSales, 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Package className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Active Products</p>
                <p className="text-2xl font-bold">{mockProducts.filter(p => p.status === "active").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <ShoppingCart className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">Total Sales</p>
                <p className="text-2xl font-bold">{totalSales}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-sky-400" />
              <div>
                <p className="text-xs text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold">${totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Download className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs text-muted-foreground">Pending Delivery</p>
                <p className="text-2xl font-bold">{mockFulfillments.filter(f => f.status !== "delivered").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-muted/30">
            <TabsTrigger value="catalog">Product Catalog</TabsTrigger>
            <TabsTrigger value="fulfillment">Fulfillment Log</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9 w-52 bg-muted/30" />
            </div>
            <Button size="sm" className="gap-1.5" onClick={() => toast({ title: "Add Product dialog coming soon" })}>
              <Plus className="w-3.5 h-3.5" /> Add Product
            </Button>
          </div>
        </div>

        <TabsContent value="catalog" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Product</th>
                    <th className="text-left px-4 py-3 font-medium">Type</th>
                    <th className="text-right px-4 py-3 font-medium">Price</th>
                    <th className="text-left px-4 py-3 font-medium">Fulfillment</th>
                    <th className="text-right px-4 py-3 font-medium">Sales</th>
                    <th className="text-right px-4 py-3 font-medium">Revenue</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(p => (
                    <tr key={p.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{p.name}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">{typeIcon(p.type)}<span className="text-muted-foreground capitalize">{p.type}</span></div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">${p.price}</td>
                      <td className="px-4 py-3 text-muted-foreground capitalize">{p.fulfillmentType}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.totalSales}</td>
                      <td className="px-4 py-3 text-right font-mono">${p.revenue.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={
                          p.status === "active" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" :
                          p.status === "draft" ? "bg-amber-500/15 text-amber-400 border-amber-500/30" :
                          "bg-muted text-muted-foreground"
                        }>{p.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="fulfillment" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Product</th>
                    <th className="text-left px-4 py-3 font-medium">Customer</th>
                    <th className="text-left px-4 py-3 font-medium">Delivered At</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockFulfillments.map(f => (
                    <tr key={f.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{f.productName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{f.customerEmail}</td>
                      <td className="px-4 py-3 text-muted-foreground">{f.deliveredAt}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={
                          f.status === "delivered" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" :
                          f.status === "pending" ? "bg-amber-500/15 text-amber-400 border-amber-500/30" :
                          "bg-red-500/15 text-red-400 border-red-500/30"
                        }>{f.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default InventoryModule;
