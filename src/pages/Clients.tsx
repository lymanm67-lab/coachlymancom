import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Users, Plus, Pencil, Trash2, DollarSign, X, Video } from "lucide-react";
import Header from "@/components/Header";
import { useIsMobile } from "@/hooks/use-mobile";
import { BusinessCardScanner } from "@/components/clients/BusinessCardScanner";
import { BulkContactImporter } from "@/components/clients/BulkContactImporter";
import QuickSendActivity from "@/components/quick-send/QuickSendActivity";

const SERVICE_TYPES = ["Speaking", "Consulting", "Book Sales", "Coaching", "Compliance"];

interface Client {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  default_rate_cents: number | null;
  service_type: string | null;
  created_at: string;
}

const emptyForm = {
  name: "",
  email: "",
  company: "",
  phone: "",
  address: "",
  notes: "",
  default_rate: "",
  service_type: "",
};

const Clients = () => {
  const { checking, isAdmin } = useRequireAdmin();
  const [searchParams] = useSearchParams();
  const isMobile = useIsMobile();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [activityFor, setActivityFor] = useState<string | null>(null);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("clients")
        .select("*")
        .order("name");
      if (error) throw error;
      setClients((data as unknown as Client[]) || []);
    } catch (err: any) {
      toast.error(err.message || "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (isAdmin) fetchClients(); }, [isAdmin]);

  if (checking || !isAdmin) return null;

  const openEdit = (client: Client) => {
    setForm({
      name: client.name,
      email: client.email,
      company: client.company || "",
      phone: client.phone || "",
      address: client.address || "",
      notes: client.notes || "",
      default_rate: client.default_rate_cents ? (client.default_rate_cents / 100).toFixed(2) : "",
      service_type: client.service_type || "",
    });
    setEditingId(client.id);
    setShowForm(true);
  };

  const openNew = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim() || null,
        phone: form.phone.trim() || null,
        address: form.address.trim() || null,
        notes: form.notes.trim() || null,
        default_rate_cents: form.default_rate ? Math.round(parseFloat(form.default_rate) * 100) : null,
        service_type: form.service_type || null,
      };

      if (editingId) {
        const { error } = await supabase.from("clients").update(payload).eq("id", editingId);
        if (error) throw error;
        toast.success("Client updated");
      } else {
        const { error } = await supabase.from("clients").insert(payload);
        if (error) throw error;
        toast.success("Client added");
      }
      setShowForm(false);
      setEditingId(null);
      fetchClients();
    } catch (err: any) {
      toast.error(err.message || "Failed to save client");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this client?")) return;
    try {
      const { error } = await supabase.from("clients").delete().eq("id", id);
      if (error) throw error;
      toast.success("Client deleted");
      fetchClients();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete client");
    }
  };

  const setField = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Clients | CoachLyman Admin</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      {isMobile && <Header />}

      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Clients</h1>
            <p className="text-muted-foreground mt-1">Manage your client database</p>
          </div>
          <div className="flex gap-2">
            <BulkContactImporter onSaved={fetchClients} />
            <BusinessCardScanner onSaved={fetchClients} autoOpen={searchParams.get("scan") === "1"} />
            <Button onClick={openNew}>
              <Plus className="w-4 h-4 mr-1.5" />
              Add Client
            </Button>
          </div>
        </div>

        {showForm && (
          <Card className="mb-8 border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {editingId ? "Edit Client" : "New Client"}
                </span>
                <Button variant="ghost" size="icon" onClick={() => { setShowForm(false); setEditingId(null); }}>
                  <X className="w-4 h-4" />
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name *</Label>
                    <Input required value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="John Doe" />
                  </div>
                  <div className="space-y-2">
                    <Label>Email *</Label>
                    <Input required type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} placeholder="client@example.com" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Company</Label>
                    <Input value={form.company} onChange={(e) => setField("company", e.target.value)} placeholder="Acme Corp" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={form.phone} onChange={(e) => setField("phone", e.target.value)} placeholder="(555) 123-4567" />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Default Rate (USD)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="number" step="0.01" min="0" value={form.default_rate} onChange={(e) => setField("default_rate", e.target.value)} placeholder="150.00" className="pl-9" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Service Type</Label>
                    <Select value={form.service_type} onValueChange={(v) => setField("service_type", v)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service type" />
                      </SelectTrigger>
                      <SelectContent>
                        {SERVICE_TYPES.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input value={form.address} onChange={(e) => setField("address", e.target.value)} placeholder="123 Main St, City, ST 12345" />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea value={form.notes} onChange={(e) => setField("notes", e.target.value)} placeholder="Additional notes about this client..." rows={2} />
                </div>
                <div className="flex gap-2 pt-2">
                  <Button type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Update Client" : "Add Client"}</Button>
                  <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingId(null); }}>Cancel</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          {loading ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">Loading clients...</CardContent></Card>
          ) : clients.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
                <p className="text-muted-foreground">No clients yet. Add your first one!</p>
              </CardContent>
            </Card>
          ) : (
            clients.map((client) => (
              <Card key={client.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="py-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <p className="font-medium">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.email}{client.company ? ` · ${client.company}` : ""}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        {client.phone && <span>{client.phone}</span>}
                        {client.service_type && <span className="bg-muted px-2 py-0.5 rounded">{client.service_type}</span>}
                        {client.default_rate_cents && <span className="font-medium">${(client.default_rate_cents / 100).toFixed(2)}/session</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <Button
                        size="sm"
                        variant={activityFor === client.id ? "default" : "outline"}
                        onClick={() => setActivityFor(activityFor === client.id ? null : client.id)}
                        title="Show video activity"
                      >
                        <Video className="w-3.5 h-3.5 mr-1" />Videos
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openEdit(client)}>
                        <Pencil className="w-3.5 h-3.5 mr-1" />Edit
                      </Button>
                      <Button size="sm" variant="outline" className="text-destructive" onClick={() => handleDelete(client.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                  {activityFor === client.id && (
                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">Quick Send video activity</p>
                      <QuickSendActivity email={client.email} limit={20} />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Clients;
