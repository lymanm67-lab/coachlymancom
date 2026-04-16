import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, DollarSign, FileText, Plus, Search, Calendar, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Contractor {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "inactive" | "onboarding";
  rate: number;
  rateType: "hourly" | "monthly" | "project";
  startDate: string;
  totalPaid: number;
  w9Status: "received" | "pending" | "not_requested";
  lastPayment: string | null;
}

const mockContractors: Contractor[] = [
  { id: "1", name: "Sarah Chen", email: "sarah@design.co", role: "UI/UX Designer", status: "active", rate: 85, rateType: "hourly", startDate: "2025-06-01", totalPaid: 12750, w9Status: "received", lastPayment: "2026-04-01" },
  { id: "2", name: "Marcus Johnson", email: "marcus@dev.io", role: "Full-Stack Developer", status: "active", rate: 5000, rateType: "monthly", startDate: "2025-03-15", totalPaid: 60000, w9Status: "received", lastPayment: "2026-04-01" },
  { id: "3", name: "Priya Patel", email: "priya@copy.com", role: "Copywriter", status: "active", rate: 65, rateType: "hourly", startDate: "2025-09-01", totalPaid: 8450, w9Status: "pending", lastPayment: "2026-03-15" },
  { id: "4", name: "James Wright", email: "james@video.co", role: "Video Editor", status: "inactive", rate: 2500, rateType: "project", startDate: "2025-01-10", totalPaid: 7500, w9Status: "received", lastPayment: "2025-12-01" },
  { id: "5", name: "Ana Rodriguez", email: "ana@social.io", role: "Social Media Manager", status: "onboarding", rate: 3000, rateType: "monthly", startDate: "2026-04-10", totalPaid: 0, w9Status: "not_requested", lastPayment: null },
];

interface Payment {
  id: string;
  contractorName: string;
  amount: number;
  date: string;
  method: string;
  status: "paid" | "pending" | "scheduled";
  description: string;
}

const mockPayments: Payment[] = [
  { id: "p1", contractorName: "Sarah Chen", amount: 4250, date: "2026-04-01", method: "ACH", status: "paid", description: "March design work (50 hrs)" },
  { id: "p2", contractorName: "Marcus Johnson", amount: 5000, date: "2026-04-01", method: "Wire", status: "paid", description: "April retainer" },
  { id: "p3", contractorName: "Priya Patel", amount: 1950, date: "2026-04-15", method: "ACH", status: "scheduled", description: "Blog content (30 hrs)" },
  { id: "p4", contractorName: "Ana Rodriguez", amount: 3000, date: "2026-04-30", method: "ACH", status: "pending", description: "First month retainer" },
];

const HRModule = () => {
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState("contractors");
  const { toast } = useToast();

  const filtered = mockContractors.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.role.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = (s: string) => {
    if (s === "active") return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    if (s === "onboarding") return "bg-sky-500/15 text-sky-400 border-sky-500/30";
    return "bg-muted text-muted-foreground";
  };

  const w9Color = (s: string) => {
    if (s === "received") return "text-emerald-400";
    if (s === "pending") return "text-amber-400";
    return "text-muted-foreground";
  };

  const totalMonthlyBurn = mockContractors.filter(c => c.status === "active").reduce((sum, c) => {
    if (c.rateType === "monthly") return sum + c.rate;
    if (c.rateType === "hourly") return sum + c.rate * 40; // est
    return sum + c.rate / 3; // project spread
  }, 0);

  const pendingW9 = mockContractors.filter(c => c.w9Status === "pending").length;

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Users className="w-5 h-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Active Contractors</p>
                <p className="text-2xl font-bold">{mockContractors.filter(c => c.status === "active").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">Est. Monthly Burn</p>
                <p className="text-2xl font-bold">${totalMonthlyBurn.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-sky-400" />
              <div>
                <p className="text-xs text-muted-foreground">Payments This Month</p>
                <p className="text-2xl font-bold">{mockPayments.filter(p => p.date.startsWith("2026-04")).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/40">
          <CardContent className="pt-5">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-xs text-muted-foreground">Pending W-9s</p>
                <p className="text-2xl font-bold">{pendingW9}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <div className="flex items-center justify-between">
          <TabsList className="bg-muted/30">
            <TabsTrigger value="contractors">Contractors</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
            <TabsTrigger value="tax">1099 Tracker</TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground" />
              <Input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} className="pl-8 h-9 w-52 bg-muted/30" />
            </div>
            <Button size="sm" className="gap-1.5" onClick={() => toast({ title: "Add Contractor dialog coming soon" })}>
              <Plus className="w-3.5 h-3.5" /> Add Contractor
            </Button>
          </div>
        </div>

        <TabsContent value="contractors" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Name</th>
                    <th className="text-left px-4 py-3 font-medium">Role</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                    <th className="text-right px-4 py-3 font-medium">Rate</th>
                    <th className="text-left px-4 py-3 font-medium">W-9</th>
                    <th className="text-right px-4 py-3 font-medium">Total Paid</th>
                    <th className="text-right px-4 py-3 font-medium">Last Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(c => (
                    <tr key={c.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-medium text-foreground">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{c.role}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={statusColor(c.status)}>{c.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        ${c.rate.toLocaleString()}<span className="text-muted-foreground text-xs">/{c.rateType === "hourly" ? "hr" : c.rateType === "monthly" ? "mo" : "proj"}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium ${w9Color(c.w9Status)}`}>{c.w9Status === "received" ? "✓ Received" : c.w9Status === "pending" ? "⏳ Pending" : "—"}</span>
                      </td>
                      <td className="px-4 py-3 text-right font-mono">${c.totalPaid.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-muted-foreground">{c.lastPayment || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardContent className="p-0">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Contractor</th>
                    <th className="text-left px-4 py-3 font-medium">Description</th>
                    <th className="text-right px-4 py-3 font-medium">Amount</th>
                    <th className="text-left px-4 py-3 font-medium">Method</th>
                    <th className="text-left px-4 py-3 font-medium">Date</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockPayments.map(p => (
                    <tr key={p.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="px-4 py-3 font-medium text-foreground">{p.contractorName}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.description}</td>
                      <td className="px-4 py-3 text-right font-mono">${p.amount.toLocaleString()}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.method}</td>
                      <td className="px-4 py-3 text-muted-foreground">{p.date}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={
                          p.status === "paid" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" :
                          p.status === "scheduled" ? "bg-sky-500/15 text-sky-400 border-sky-500/30" :
                          "bg-amber-500/15 text-amber-400 border-amber-500/30"
                        }>{p.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax" className="mt-4">
          <Card className="bg-card/60 border-border/40">
            <CardHeader>
              <CardTitle className="text-base">2026 1099-NEC Tracker</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/30 text-muted-foreground text-xs">
                    <th className="text-left px-4 py-3 font-medium">Contractor</th>
                    <th className="text-right px-4 py-3 font-medium">YTD Payments</th>
                    <th className="text-left px-4 py-3 font-medium">W-9 Status</th>
                    <th className="text-left px-4 py-3 font-medium">1099 Required</th>
                    <th className="text-left px-4 py-3 font-medium">Filing Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockContractors.map(c => {
                    const requires1099 = c.totalPaid >= 600;
                    return (
                      <tr key={c.id} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                        <td className="px-4 py-3 font-medium text-foreground">{c.name}</td>
                        <td className="px-4 py-3 text-right font-mono">${c.totalPaid.toLocaleString()}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium ${w9Color(c.w9Status)}`}>
                            {c.w9Status === "received" ? "✓ On file" : c.w9Status === "pending" ? "⏳ Requested" : "Not requested"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {requires1099 ? (
                            <Badge variant="outline" className="bg-amber-500/15 text-amber-400 border-amber-500/30">Yes</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">Under $600</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {requires1099 ? "Not yet filed" : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default HRModule;
