import { useState, useEffect, useRef, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Send, Plus, RefreshCw, ExternalLink, FileText, DollarSign, Eye, ArrowLeft,
  Repeat, Upload, CheckCircle, Clock, AlertTriangle, XCircle, Ban, Users,
  Trash2, Pencil, Download
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { MoreVertical } from "lucide-react";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import * as XLSX from "xlsx";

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

interface ParsedContact {
  name: string;
  email: string;
  company: string;
  service_type: string;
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
  const [statusFilter, setStatusFilter] = useState("all");

  // Upload state
  const [parsedContacts, setParsedContacts] = useState<ParsedContact[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ added: number; skipped: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  // Invoice stats
  const invoiceStats = useMemo(() => {
    const now = Date.now() / 1000;
    const stats = {
      draft: { count: 0, total: 0 },
      sent: { count: 0, total: 0 },
      paid: { count: 0, total: 0 },
      overdue: { count: 0, total: 0 },
      canceled: { count: 0, total: 0 },
    };
    invoices.forEach((inv) => {
      const amt = Math.max(inv.amount_due, inv.amount_paid) / 100;
      if (inv.status === "paid") {
        stats.paid.count++;
        stats.paid.total += amt;
      } else if (inv.status === "void" || inv.status === "uncollectible") {
        stats.canceled.count++;
        stats.canceled.total += amt;
      } else if (inv.status === "draft") {
        stats.draft.count++;
        stats.draft.total += amt;
      } else if (inv.status === "open" && inv.due_date && inv.due_date < now) {
        stats.overdue.count++;
        stats.overdue.total += amt;
      } else {
        stats.sent.count++;
        stats.sent.total += amt;
      }
    });
    return stats;
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (statusFilter === "all") return invoices;
    const now = Date.now() / 1000;
    return invoices.filter((inv) => {
      if (statusFilter === "paid") return inv.status === "paid";
      if (statusFilter === "canceled") return inv.status === "void" || inv.status === "uncollectible";
      if (statusFilter === "draft") return inv.status === "draft";
      if (statusFilter === "overdue") return inv.status === "open" && inv.due_date != null && inv.due_date < now;
      if (statusFilter === "sent") return inv.status === "open" && (!inv.due_date || inv.due_date >= now);
      return true;
    });
  }, [invoices, statusFilter]);

  if (checking || !isAdmin) return null;

  // Excel upload handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadResult(null);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = evt.target?.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows: any[] = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        if (rows.length === 0) {
          toast.error("No data found in the file");
          return;
        }

        // Normalize column headers (case-insensitive)
        const contacts: ParsedContact[] = rows.map((row) => {
          const keys = Object.keys(row);
          const find = (patterns: string[]) =>
            keys.find((k) => patterns.some((p) => k.toLowerCase().includes(p))) || "";
          return {
            name: String(row[find(["name", "full name", "contact"])] || "").trim(),
            email: String(row[find(["email", "e-mail", "mail"])] || "").trim(),
            company: String(row[find(["company", "organization", "org", "business"])] || "").trim(),
            service_type: String(row[find(["service", "type", "category"])] || "").trim(),
          };
        }).filter((c) => c.email && c.email.includes("@"));

        if (contacts.length === 0) {
          toast.error("No valid contacts found. Make sure your file has an 'Email' column.");
          return;
        }

        setParsedContacts(contacts);
        toast.success(`Found ${contacts.length} contacts ready to import`);
      } catch (err) {
        toast.error("Failed to parse file. Please use .xlsx or .xls format.");
      }
    };
    reader.readAsBinaryString(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImportContacts = async () => {
    if (parsedContacts.length === 0) return;
    setUploading(true);
    let added = 0;
    let skipped = 0;

    try {
      for (const contact of parsedContacts) {
        // Insert into clients table
        const { error: clientErr } = await supabase.from("clients").insert({
          name: contact.name || contact.email.split("@")[0],
          email: contact.email,
          company: contact.company || null,
          service_type: contact.service_type || null,
        });

        if (clientErr) {
          if (clientErr.message?.includes("duplicate") || clientErr.code === "23505") {
            skipped++;
          } else {
            console.error("Client insert error:", clientErr);
            skipped++;
          }
        } else {
          added++;
        }

        // Insert into broadcast_contacts
        await supabase.from("broadcast_contacts").insert({
          email: contact.email,
          name: contact.name || null,
          agency_name: contact.company || null,
          source: "excel_import",
          tags: contact.service_type ? [contact.service_type] : [],
        }).then(({ error }) => {
          if (error && !error.message?.includes("duplicate") && error.code !== "23505") {
            console.error("Broadcast contact insert error:", error);
          }
        });
      }

      setUploadResult({ added, skipped });
      setParsedContacts([]);
      toast.success(`Imported ${added} contacts${skipped > 0 ? ` (${skipped} duplicates skipped)` : ""}`);
      fetchClients();
    } catch (err: any) {
      toast.error(err.message || "Import failed");
    } finally {
      setUploading(false);
    }
  };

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

  const displayStatus = (inv: Invoice) => {
    const now = Date.now() / 1000;
    if (inv.status === "paid") return "Paid";
    if (inv.status === "void" || inv.status === "uncollectible") return "Canceled";
    if (inv.status === "draft") return "Draft";
    if (inv.status === "open" && inv.due_date && inv.due_date < now) return "Overdue";
    return "Sent";
  };

  const displayStatusColor = (inv: Invoice) => {
    const s = displayStatus(inv);
    switch (s) {
      case "Paid": return "bg-green-100 text-green-800 border-green-200";
      case "Sent": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Draft": return "bg-muted text-muted-foreground";
      case "Overdue": return "bg-orange-100 text-orange-800 border-orange-200";
      case "Canceled": return "bg-red-100 text-red-800 border-red-200";
      default: return "bg-muted text-muted-foreground";
    }
  };

  const handleVoidInvoice = async (inv: Invoice) => {
    if (inv.status !== "open") {
      toast.error("Only sent/open invoices can be voided. Paid invoices cannot be voided.");
      return;
    }

    if (!confirm("Are you sure you want to void this invoice? This cannot be undone.")) return;
    try {
      const { data, error } = await supabase.functions.invoke("void-invoice", {
        body: { invoice_id: inv.id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      toast.success("Invoice voided successfully");
      fetchInvoices();
    } catch (err: any) {
      toast.error(err.message || "Failed to void invoice");
    }
  };

  const handleDownloadInvoice = (inv: Invoice) => {
    if (inv.hosted_invoice_url) {
      window.open(inv.hosted_invoice_url + "/pdf", "_blank");
    } else {
      toast.error("No downloadable PDF available for this invoice");
    }
  };

  const handleEditInvoice = (inv: Invoice) => {
    // Pre-fill the form with this invoice's data for re-sending
    setEmail(inv.customer_email);
    setName(inv.customer_name || "");
    setAmount(((inv.amount_due || inv.amount_paid) / 100).toFixed(2));
    setDescription(inv.description || "");
    setShowForm(true);
    setShowPreview(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };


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
        <div className="bg-card border rounded-lg p-6 space-y-6">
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
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Bill To</p>
            <p className="font-medium">{name || "—"}</p>
            <p className="text-sm text-muted-foreground">{email}</p>
          </div>
          <Separator />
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
                    <span className="text-xs text-primary font-medium">Recurring — every {recurringInterval}</span>
                  </div>
                )}
              </div>
              <p className="font-bold text-right">${parseFloat(amount || "0").toFixed(2)}</p>
            </div>
          </div>
          <Separator />
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold">Total Due</span>
            <span className="text-2xl font-bold">${parseFloat(amount || "0").toFixed(2)}</span>
          </div>
        </div>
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

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Invoices</h1>
            <p className="text-muted-foreground mt-1">Create, track, and manage invoices</p>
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

        {/* ── Status Summary Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
          {[
            { key: "draft", label: "Draft", icon: FileText, color: "text-muted-foreground", bg: "bg-muted/50" },
            { key: "sent", label: "Sent", icon: Send, color: "text-blue-600", bg: "bg-blue-50" },
            { key: "paid", label: "Paid", icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
            { key: "overdue", label: "Overdue", icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
            { key: "canceled", label: "Canceled", icon: Ban, color: "text-red-600", bg: "bg-red-50" },
          ].map(({ key, label, icon: Icon, color, bg }) => {
            const stat = invoiceStats[key as keyof typeof invoiceStats];
            const isActive = statusFilter === key;
            return (
              <Card
                key={key}
                className={`cursor-pointer transition-all hover:shadow-md ${isActive ? "ring-2 ring-primary" : ""}`}
                onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center`}>
                      <Icon className={`w-4 h-4 ${color}`} />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{label}</span>
                  </div>
                  <p className="text-2xl font-bold">{stat.count}</p>
                  <p className="text-xs text-muted-foreground">${stat.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {statusFilter !== "all" && (
          <div className="flex items-center gap-2 mb-4">
            <Badge variant="secondary" className="text-sm">
              Showing: {statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => setStatusFilter("all")}>
              <XCircle className="w-4 h-4 mr-1" /> Clear filter
            </Button>
          </div>
        )}

        {/* ── Tabs: Invoices + Import Clients ── */}
        <Tabs defaultValue="invoices" className="space-y-6">
          <TabsList>
            <TabsTrigger value="invoices">
              <FileText className="w-4 h-4 mr-1.5" /> Invoices ({filteredInvoices.length})
            </TabsTrigger>
            <TabsTrigger value="import">
              <Upload className="w-4 h-4 mr-1.5" /> Import Clients
            </TabsTrigger>
          </TabsList>

          {/* ── Invoices Tab ── */}
          <TabsContent value="invoices" className="space-y-4">
            {/* Preview Mode */}
            {showPreview && <InvoicePreview />}

            {/* Create Invoice Form */}
            {showForm && !showPreview && (
              <Card className="mb-4 border-2 border-primary/20">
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
              {loading && filteredInvoices.length === 0 ? (
                <Card><CardContent className="py-12 text-center text-muted-foreground">Loading invoices...</CardContent></Card>
              ) : filteredInvoices.length === 0 ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">
                      {statusFilter !== "all" ? `No ${statusFilter} invoices found.` : "No invoices yet. Create your first one!"}
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filteredInvoices.map((inv) => (
                  <Card key={inv.id} className="hover:shadow-sm transition-shadow">
                    <CardContent className="py-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {inv.number && (
                              <span className="text-xs font-mono text-muted-foreground">#{inv.number}</span>
                            )}
                            <p className="font-medium truncate">{inv.customer_name || inv.customer_email}</p>
                            <Badge variant="outline" className={displayStatusColor(inv)}>
                              {displayStatus(inv)}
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
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-lg font-bold">
                            ${(Math.max(inv.amount_due, inv.amount_paid) / 100).toFixed(2)}
                          </span>
                          {inv.hosted_invoice_url && (
                            <Button size="sm" variant="outline" onClick={() => window.open(inv.hosted_invoice_url!, "_blank")}>
                              <ExternalLink className="w-3.5 h-3.5 mr-1" />
                              View
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon" variant="ghost" className="h-8 w-8">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditInvoice(inv)}>
                                <Pencil className="w-4 h-4 mr-2" /> Edit & Resend
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleDownloadInvoice(inv)}>
                                <Download className="w-4 h-4 mr-2" /> Save PDF
                              </DropdownMenuItem>
                              {inv.status === "open" ? (
                                <DropdownMenuItem className="text-destructive" onClick={() => handleVoidInvoice(inv)}>
                                  <Trash2 className="w-4 h-4 mr-2" /> Void Invoice
                                </DropdownMenuItem>
                              ) : inv.status === "paid" ? (
                                <DropdownMenuItem disabled className="text-muted-foreground opacity-60 cursor-not-allowed">
                                  <Ban className="w-4 h-4 mr-2" /> Paid – cannot void
                                </DropdownMenuItem>
                              ) : null}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* ── Import Clients Tab ── */}
          <TabsContent value="import" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Import Potential Clients from Excel
                </CardTitle>
                <CardDescription>
                  Upload an .xlsx or .xls file with columns: <strong>Name, Email, Company, Service Type</strong>.
                  Contacts will be added to both your Clients list and Broadcast Contacts for email campaigns.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Upload Area */}
                <div
                  className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
                  <p className="font-medium">Click to upload or drag & drop</p>
                  <p className="text-sm text-muted-foreground mt-1">.xlsx or .xls files only</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".xlsx,.xls"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>

                {/* Upload Result */}
                {uploadResult && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200">
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-green-800">Import Complete</p>
                      <p className="text-sm text-green-700">{uploadResult.added} contacts added, {uploadResult.skipped} duplicates skipped</p>
                    </div>
                  </div>
                )}

                {/* Preview Parsed Contacts */}
                {parsedContacts.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Preview ({parsedContacts.length} contacts)
                      </h3>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setParsedContacts([])}>
                          Cancel
                        </Button>
                        <Button size="sm" onClick={handleImportContacts} disabled={uploading}>
                          {uploading ? <RefreshCw className="w-4 h-4 mr-1.5 animate-spin" /> : <CheckCircle className="w-4 h-4 mr-1.5" />}
                          {uploading ? "Importing..." : `Import ${parsedContacts.length} Contacts`}
                        </Button>
                      </div>
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                      <div className="grid grid-cols-4 gap-2 p-3 bg-muted text-xs font-semibold uppercase tracking-wider">
                        <span>Name</span>
                        <span>Email</span>
                        <span>Company</span>
                        <span>Service Type</span>
                      </div>
                      <div className="max-h-64 overflow-y-auto divide-y">
                        {parsedContacts.slice(0, 50).map((c, i) => (
                          <div key={i} className="grid grid-cols-4 gap-2 p-3 text-sm">
                            <span className="truncate">{c.name || "—"}</span>
                            <span className="truncate text-muted-foreground">{c.email}</span>
                            <span className="truncate">{c.company || "—"}</span>
                            <span className="truncate">{c.service_type || "—"}</span>
                          </div>
                        ))}
                        {parsedContacts.length > 50 && (
                          <div className="p-3 text-center text-sm text-muted-foreground">
                            ...and {parsedContacts.length - 50} more
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Existing Clients Count */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    {clients.length} clients currently in database
                  </div>
                  <Button variant="outline" size="sm" onClick={() => window.location.href = "/clients"}>
                    <Users className="w-4 h-4 mr-1.5" /> View All Clients
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Invoices;
