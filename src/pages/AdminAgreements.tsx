import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRequireAdmin } from "@/hooks/useRequireAdmin";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Plus, Eye, Copy, Send, Trash2, FileSignature, ArrowLeft, Save, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Helmet } from "react-helmet-async";
import ReactMarkdown from "react-markdown";
import { DOCUMENT_BRANDS, detectBrand, getBrand } from "@/components/documents/brandConfig";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  signed: "bg-emerald-500/20 text-emerald-400",
  expired: "bg-destructive/20 text-destructive",
};

// ─── Composer ────────────────────────────────────────────────────
interface ComposerProps {
  agreementId: string | null;
  onClose: () => void;
  onSaved: () => void;
}

const AgreementComposer = ({ agreementId, onClose, onSaved }: ComposerProps) => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [clientId, setClientId] = useState<string | null>(null);
  const [validUntil, setValidUntil] = useState("");
  const [notes, setNotes] = useState("");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [brandId, setBrandId] = useState<string>("coaching");
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiBrief, setAiBrief] = useState("");
  const [preview, setPreview] = useState(false);

  // Auto-detect brand when template or title changes
  useEffect(() => {
    const detected = detectBrand(undefined, title);
    setBrandId(detected);
  }, [title]);

  const { data: clients } = useQuery({
    queryKey: ["clients-for-agreements"],
    queryFn: async () => {
      const { data, error } = await supabase.from("clients").select("id, name, company").order("name");
      if (error) throw error;
      return data;
    },
  });

  const { data: templates } = useQuery({
    queryKey: ["agreement-templates"],
    queryFn: async () => {
      const { data, error } = await supabase.from("agreement_templates").select("*").order("name");
      if (error) throw error;
      return data;
    },
  });

  // Load existing agreement
  useQuery({
    queryKey: ["agreement-detail", agreementId],
    enabled: !!agreementId,
    queryFn: async () => {
      const { data, error } = await supabase.from("agreements").select("*").eq("id", agreementId!).single();
      if (error) throw error;
      setTitle(data.title);
      setContent(data.content || "");
      setClientId(data.client_id);
      setValidUntil(data.valid_until || "");
      setNotes(data.notes || "");
      setTemplateId(data.template_id);
      return data;
    },
  });

  const applyTemplate = (tplId: string) => {
    const tpl = templates?.find((t: any) => t.id === tplId);
    if (!tpl) return;
    setTemplateId(tplId);
    if (!title) setTitle(tpl.name);

    // Replace placeholders with client info if selected
    let body = tpl.content || "";
    if (clientId) {
      const client = clients?.find((c: any) => c.id === clientId);
      if (client) {
        body = body.replace(/\[CLIENT_NAME\]/g, client.company || client.name);
        body = body.replace(/\[PARTY_B\]/g, client.company || client.name);
      }
    }
    body = body.replace(/\[DATE\]/g, format(new Date(), "MMMM d, yyyy"));
    setContent(body);
    toast.success("Template applied");
  };

  const handleAIDraft = async () => {
    if (!aiBrief.trim()) return;
    setIsGenerating(true);
    try {
      const resp = await supabase.functions.invoke("engagement-ai", {
        body: {
          type: "marketing-agent",
          agentId: "zara",
          agentName: "Agreement Builder™ AI",
          agentRole: "Contract Drafting Specialist",
          agentTitle: "Agreement Builder™",
          prompt: `You are a professional contract drafting assistant for Dr. Lyman Montgomery's business. Draft a professional agreement/contract based on this brief:\n\n${aiBrief}\n\nClient: ${clientId ? clients?.find((c: any) => c.id === clientId)?.name || "TBD" : "TBD"}\nDate: ${format(new Date(), "MMMM d, yyyy")}\n\nUse markdown formatting. Include standard sections: scope, deliverables, payment terms, confidentiality, termination. Make it professional but clear. Use placeholder brackets like [AMOUNT] where specific values need to be filled in. Do NOT use em dashes.`,
        },
      });

      if (resp.error) throw resp.error;

      const reader = resp.data instanceof ReadableStream ? resp.data.getReader() : null;
      if (reader) {
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let idx: number;
          while ((idx = buffer.indexOf("\n")) !== -1) {
            let line = buffer.slice(0, idx);
            buffer = buffer.slice(idx + 1);
            if (line.endsWith("\r")) line = line.slice(0, -1);
            if (!line.startsWith("data: ")) continue;
            const json = line.slice(6).trim();
            if (json === "[DONE]") break;
            try {
              const p = JSON.parse(json);
              const c = p.choices?.[0]?.delta?.content;
              if (c) { fullText += c; setContent(fullText); }
            } catch {}
          }
        }
      } else {
        setContent(resp.data?.text || JSON.stringify(resp.data));
      }
      toast.success("AI draft generated");
    } catch (err: any) {
      toast.error(err.message || "AI generation failed");
    } finally {
      setIsGenerating(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const payload = {
        title,
        content,
        client_id: clientId,
        valid_until: validUntil || null,
        notes: notes || null,
        template_id: templateId,
        user_id: user.id,
      };

      if (agreementId) {
        const { error } = await supabase.from("agreements").update(payload).eq("id", agreementId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("agreements").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success(agreementId ? "Agreement updated" : "Agreement created");
      onSaved();
    },
    onError: (err) => toast.error(err.message),
  });

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <Button variant="ghost" onClick={onClose} className="mb-4 gap-2">
        <ArrowLeft className="w-4 h-4" /> Back to Agreements
      </Button>

      <h1 className="text-2xl font-display font-bold mb-6">
        {agreementId ? "Edit Agreement" : "New Agreement"}
      </h1>

      <div className="space-y-6">
        {/* Client & Template selection */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Client</Label>
            <Select value={clientId || ""} onValueChange={setClientId}>
              <SelectTrigger><SelectValue placeholder="Link to client..." /></SelectTrigger>
              <SelectContent>
                {clients?.map((c: any) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Start from Template</Label>
            <Select value={templateId || ""} onValueChange={applyTemplate}>
              <SelectTrigger><SelectValue placeholder="Choose template..." /></SelectTrigger>
              <SelectContent>
                {templates?.map((t: any) => (
                  <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Title, Brand, Valid Until */}
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Agreement Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Coaching Agreement - Q2 2026" />
          </div>
          <div className="space-y-2">
            <Label>Brand</Label>
            <Select value={brandId} onValueChange={setBrandId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.values(DOCUMENT_BRANDS).map((b) => (
                  <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valid Until</Label>
            <Input type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
          </div>
        </div>

        {/* AI Drafting */}
        <Card className="border-accent/20 bg-accent/5">
          <CardContent className="pt-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-accent">
              <Sparkles className="w-4 h-4" /> AI-Assisted Drafting
            </div>
            <Textarea
              value={aiBrief}
              onChange={(e) => setAiBrief(e.target.value)}
              placeholder="Describe what this agreement should cover... e.g. '6-month executive coaching engagement, $5,000/month, bi-weekly sessions, includes assessment and action plan'"
              rows={3}
              className="resize-none"
            />
            <Button
              size="sm"
              onClick={handleAIDraft}
              disabled={isGenerating || !aiBrief.trim()}
              className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              Generate Draft
            </Button>
          </CardContent>
        </Card>

        {/* Content Editor / Preview toggle */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Agreement Content</Label>
            <Button variant="ghost" size="sm" onClick={() => setPreview(!preview)}>
              {preview ? "Edit" : "Preview"}
            </Button>
          </div>
          {preview ? (
            <Card>
              <CardContent className="pt-4 prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{content}</ReactMarkdown>
              </CardContent>
            </Card>
          ) : (
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Agreement content in markdown..."
              rows={20}
              className="font-mono text-sm resize-y"
            />
          )}
        </div>

        {/* Notes */}
        <div className="space-y-2">
          <Label>Internal Notes</Label>
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Notes (not visible to client)" rows={2} className="resize-none" />
        </div>

        <div className="flex gap-3">
          <Button onClick={() => saveMutation.mutate()} disabled={!title.trim() || saveMutation.isPending} className="btn-premium gap-2">
            <Save className="w-4 h-4" /> {agreementId ? "Update" : "Save"} Agreement
          </Button>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
};

// ─── List Page ───────────────────────────────────────────────────
const AdminAgreements = ({ embedded }: { embedded?: boolean }) => {
  if (!embedded) useRequireAdmin();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const { data: agreements, isLoading } = useQuery({
    queryKey: ["agreements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agreements")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("agreements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] });
      toast.success("Agreement deleted");
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("agreements")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agreements"] });
      toast.success("Agreement marked as sent");
    },
  });

  const copyShareLink = (token: string) => {
    const url = `${window.location.origin}/agreement/${token}`;
    navigator.clipboard.writeText(url);
    toast.success("Share link copied!");
  };

  if (editingId || creating) {
    return (
      <AgreementComposer
        agreementId={editingId}
        onClose={() => { setEditingId(null); setCreating(false); }}
        onSaved={() => {
          setEditingId(null);
          setCreating(false);
          queryClient.invalidateQueries({ queryKey: ["agreements"] });
        }}
      />
    );
  }

  const listContent = (
    <>
      <div className={embedded ? "flex justify-end mb-4" : "flex items-center justify-between mb-8"}>
        {!embedded && (
          <div>
            <h1 className="text-2xl font-display font-bold">Agreement Builder™</h1>
            <p className="text-sm text-muted-foreground">Create, send, and track client agreements</p>
          </div>
        )}
        <Button onClick={() => setCreating(true)} className="btn-premium gap-2">
          <Plus className="w-4 h-4" /> New Agreement
        </Button>
      </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : !agreements?.length ? (
          <Card className="text-center py-16">
            <CardContent>
              <FileSignature className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
              <p className="text-muted-foreground">No agreements yet. Create your first one!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {agreements.map((a: any) => (
              <Card key={a.id} className="hover:border-accent/30 transition-colors">
                <CardContent className="flex items-center gap-4 p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold truncate">{a.title}</h3>
                      <Badge className={statusColors[a.status] || ""} variant="secondary">{a.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {(a.clients as any)?.company || (a.clients as any)?.name || "No client"} ·{" "}
                      {format(new Date(a.created_at), "MMM d, yyyy")}
                      {a.valid_until && ` · Expires ${format(new Date(a.valid_until), "MMM d")}`}
                      {a.signed_at && ` · Signed ${format(new Date(a.signed_at), "MMM d")}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="icon" onClick={() => setEditingId(a.id)} title="Edit">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => copyShareLink(a.share_token)} title="Copy link">
                      <Copy className="w-4 h-4" />
                    </Button>
                    {a.status === "draft" && (
                      <Button variant="ghost" size="icon" onClick={() => sendMutation.mutate(a.id)} title="Mark sent">
                        <Send className="w-4 h-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(a.id)} title="Delete" className="hover:text-destructive">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </>
    );

  if (embedded) return listContent;

  return (
    <>
      <Helmet><title>Agreement Builder™ | Admin</title></Helmet>
      <div className="container max-w-5xl mx-auto px-4 py-8">
        {listContent}
      </div>
    </>
  );
};

export default AdminAgreements;
