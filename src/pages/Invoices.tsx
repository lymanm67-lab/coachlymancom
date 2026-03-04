import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Send, Plus, RefreshCw, ExternalLink, FileText, DollarSign, Eye, ArrowLeft, Repeat } from "lucide-react";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";

const COMPANIES = [
  "Focused Driven Lifestyle Coaching",
  "Focused Driven Compliance",
  "Dr. Lyman A. Montgomery",
];

const DESCRIPTION_PRESETS = ["Speaking", "Consulting", "Book Sales"];

interface Invoice {
  id: string;
  number: string | null;
  customer_email: string;
  customer_name: string | null;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: string;
  hosted_invoice_url: string | null;
  created: number;
  due_date: number | null;
  description: string;
}

interface SavedClient {
  id: string;
  name: string;
  email: string;
  company: string | null;
  default_rate_cents: number | null;
  service_type: string | null;
}

const Invoices = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const isMobile = useIsMobile();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [clients, setClients] = useState<SavedClient[]>([]);
  const [selectedClientId, setSelectedClientId] = useState<string>("");

  // Form state
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [customNote, setCustomNote] = useState("");
  const [dueDays, setDueDays] = useState("30");
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringInterval, setRecurringInterval] = useState("month");

  const fetchClients = async () => {
    try {
      const { data, error } = await supabase
        .from("clients")
        .select("id, name, email, company, default_rate_cents, service_type")
        .order("name");
      if (error) throw error;
      setClients((data as unknown as SavedClient[]) || []);
    } catch {
      // silently fail
    }
  };

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Please log in first");
        return;
      }
      const { data, error } = await supabase.functions.invoke("list-invoices");
      if (error) throw error;
      setInvoices(data.invoices || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchInvoices();
      fetchClients();
    }
  }, [isAdmin]);

  if (checking || !isAdmin) return null;

  const handleClientSelect = (clientId: string) => {
    setSelectedClientId(clientId);
    if (clientId === "manual") {
      setEmail(""); setName(""); setAmount(""); setDescription("");
      return;
    }
    const client = clients.find((c) => c.id === clientId);
    if (client) {
      setEmail(client.email);
      setName(client.name);
      if (client.default_rate_cents) setAmount((client.default_rate_cents / 100).toFixed(2));
      if (client.service_type) setDescription(client.service_type);
    }
  };

  const fullDescription = [company, description, customNote.trim()].filter(Boolean).join(" — ");
  const amountCents = Math.round(parseFloat(amount) * 100);
  const isFormValid = email.trim() && amount && !isNaN(amountCents) && amountCents > 0 && fullDescription;

  const dueDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + (parseInt(dueDays) || 30));
    return d;
  };

  const handlePreview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }
    setShowPreview(true);
  };

  const handleSendInvoice = async () => {
    setSending(true);
    try {
      if (!isFormValid) throw new Error("Invalid form data");

      const { data, error } = await supabase.functions.invoke("create-invoice", {
        body: {
          customer_email: email.trim(),
          customer_name: name.trim() || undefined,
          amount_cents: amountCents,
          description: fullDescription,
          due_days: parseInt(dueDays) || 30,
          recurring: isRecurring,
          recurring_interval: isRecurring ? recurringInterval : undefined,
        },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      toast.success(`Invoice sent to ${email}!`);
      setEmail(""); setName(""); setAmount(""); setCompany("");
      setDescription(""); setCustomNote(""); setShowForm(false);
      setShowPreview(false); setIsRecurring(false);
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.message || "Failed to send invoice");
    } finally {
      setSending(false);
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "paid": return "bg-green-100 text-green-800 border-green-200";
      case "open": return "bg-blue-100 text-blue-800 border-blue-200";
      case "draft": return "bg-muted text-muted-foreground";
      case "void": return "bg-red-100 text-red-800 border-red-200";
      case "uncollectible": return "bg-orange-100 text-orange-800 border-orange-200";
      default: return "bg-muted text-muted-foreground";
    }
  };

  // Invoice Preview Component
  const InvoicePreview = () => (
    <Card className="mb-8 border-2 border-primary/30">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5" />
            Invoice Preview
          </CardTitle>
          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
            Draft — Not Sent
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Preview Card */}
        <div className="bg-card border rounded-lg p-6 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <h3 className="text-lg font-bold text-foreground">{company || "Company"}</h3>
              <p className="text-sm text-muted-foreground mt-1">Invoice Date: {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
              <p className="text-sm text-muted-foreground">
                Due Date: {dueDate().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                {parseInt(dueDays) === 0 && " (Upon Receipt)"}
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-foreground">${parseFloat(amount || "0").toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">USD</p>
            </div>
          </div>

          <Separator />

          {/* Bill To */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Bill To</p>
            <p className="font-medium">{name || "—"}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>

          <Separator />

          {/* Line Items */}
          <div>
            <div className="grid grid-cols-[1fr_auto] gap-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              <span>Description</span>
              <span className="text-right">Amount</span>
            </div>
            <div className="grid grid-cols-[1fr_auto] gap-4 py-3 border-t">
              <div>
                <p className="font-medium">{fullDescription}</p>
                {isRecurring && (
                  <div className="flex items-center gap-1 mt-1">
                    <Repeat className="w-3 h-3 text-primary" />
                    <span className="text-xs text-primary font-medium">
                      Recurring — every {recurringInterval}
                    </span>
                  </div>
                )}
              </div>
              <p className="font-bold text-right">${parseFloat(amount || "0").toFixed(2)}</p>
            </div>
          </div>

          <Separator />

          {/* Total */}
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Total Due</span>
            <span className="text-2xl font-bold">${parseFloat(amount || "0").toFixed(2)}</span>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-2 mt-6">
          <Button onClick={handleSendInvoice} disabled={sending}>
            <Send className="w-4 h-4 mr-1.5" />
            {sending ? "Sending..." : "Confirm & Send Invoice"}
          </Button>
          <Button variant="outline" onClick={() => setShowPreview(false)}>
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Edit
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Invoices | CoachLyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {isMobile && <Header />}

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Invoices</h1>
            <p className="text-muted-foreground mt-1">Create and manage Stripe invoices</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={fetchInvoices} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-1.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button onClick={() => { setShowForm(!showForm); setShowPreview(false); }}>
              <Plus className="w-4 h-4 mr-1.5" />
              New Invoice
            </Button>
          </div>
        </div>

        {/* Preview Mode */}
        {showPreview && <InvoicePreview />}

        {/* Create Invoice Form */}
        {showForm && !showPreview && (
          <Card className="mb-8 border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Send className="w-5 h-5" />
                Send New Invoice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePreview} className="space-y-4">
                {clients.length > 0 && (
                  <div className="space-y-2">
                    <Label>Select Saved Client</Label>
                    <Select value={selectedClientId} onValueChange={handleClientSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a client or enter manually" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">— Enter manually —</SelectItem>
                        {clients.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name} ({c.email})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Client Email *</Label>
                    <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@example.com" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Client Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Doe" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (USD) *</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="amount" type="number" step="0.01" min="0.50" required value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="100.00" className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Due In</Label>
                    <Select value={dueDays} onValueChange={setDueDays}>
                      <SelectTrigger><SelectValue placeholder="Select due date" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0">Upon Receipt</SelectItem>
                        <SelectItem value="7">7 Days</SelectItem>
                        <SelectItem value="14">14 Days</SelectItem>
                        <SelectItem value="30">30 Days</SelectItem>
                        <SelectItem value="60">60 Days</SelectItem>
                        <SelectItem value="90">90 Days</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Company *</Label>
                    <Select value={company} onValueChange={setCompany}>
                      <SelectTrigger><SelectValue placeholder="Select a company" /></SelectTrigger>
                      <SelectContent>
                        {COMPANIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Description *</Label>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {DESCRIPTION_PRESETS.map((preset) => (
                        <Button key={preset} type="button" size="sm" variant={description === preset ? "default" : "outline"} onClick={() => setDescription(description === preset ? "" : preset)}>
                          {preset}
                        </Button>
                      ))}
                    </div>
                    <Input value={customNote} onChange={(e) => setCustomNote(e.target.value)} placeholder="Add a custom note (optional)" className="mt-2" />
                  </div>
                </div>

                {/* Recurring Toggle */}
                <div className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <Repeat className="w-4 h-4 text-primary" />
                      <Label htmlFor="recurring" className="font-medium">Recurring Invoice</Label>
                    </div>
                    <p className="text-sm text-muted-foreground">Automatically send this invoice on a schedule</p>
                  </div>
                  <Switch id="recurring" checked={isRecurring} onCheckedChange={setIsRecurring} />
                </div>

                {isRecurring && (
                  <div className="space-y-2 pl-4 border-l-2 border-primary/20">
                    <Label>Billing Interval</Label>
                    <Select value={recurringInterval} onValueChange={setRecurringInterval}>
                      <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="week">Weekly</SelectItem>
                        <SelectItem value="month">Monthly</SelectItem>
                        <SelectItem value="year">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button type="submit">
                    <Eye className="w-4 h-4 mr-1.5" />
                    Preview Invoice
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Invoice List */}
        <div className="space-y-3">
          {loading && invoices.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">Loading invoices...</CardContent></Card>
          ) : invoices.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No invoices yet. Create your first one!</p>
              </CardContent>
            </Card>
          ) : (
            invoices.map((inv) => (
              <Card key={inv.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="py-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {inv.number && (
                          <span className="text-xs font-mono text-muted-foreground">#{inv.number}</span>
                        )}
                        <p className="font-medium truncate">{inv.customer_name || inv.customer_email}</p>
                        <Badge variant="outline" className={statusColor(inv.status || "draft")}>
                          {inv.status}
                        </Badge>
                      </div>
                      {inv.customer_name && (
                        <p className="text-sm text-muted-foreground truncate">{inv.customer_email}</p>
                      )}
                      <p className="text-sm text-muted-foreground truncate">{inv.description}</p>
                      <p className="text-xs text-muted-foreground">
                        Created {new Date(inv.created * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        {inv.due_date && ` · Due ${new Date(inv.due_date * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-lg font-bold">
                        ${(Math.max(inv.amount_due, inv.amount_paid) / 100).toFixed(2)}
                      </span>
                      {inv.hosted_invoice_url && (
                        <Button size="sm" variant="outline" onClick={() => window.open(inv.hosted_invoice_url!, "_blank")}>
                          <ExternalLink className="w-3.5 h-3.5 mr-1" />
                          View
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Invoices;
