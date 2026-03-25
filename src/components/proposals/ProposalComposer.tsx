import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Plus, Trash2, GripVertical, Save, Sparkles, Loader2, ChevronsUpDown, Check, Printer } from "lucide-react";
import { cn } from "@/lib/utils";
import DocumentAIAssistant from "@/components/documents/DocumentAIAssistant";
import { toast } from "sonner";

interface DefaultProposalData {
  title?: string;
  summary?: string;
  templateType?: string;
  clientId?: string;
  validUntil?: string;
  sections?: { section_type: string; title: string; content: string }[];
  lineItems?: { description: string; quantity: number; unit_price_cents: number; discount_pct: number; item_type: string; duration: string }[];
}

interface Props {
  proposalId: string | null;
  onClose: () => void;
  onSaved: () => void;
  defaultData?: DefaultProposalData;
}

const TEMPLATES: Record<string, { sections: { section_type: string; title: string; content: string }[] }> = {
  coaching: {
    sections: [
      { section_type: "text", title: "About Dr. Lyman Montgomery", content: "With 30+ years of experience, Dr. Lyman Montgomery is a certified executive coach, author, and speaker who helps leaders unlock clarity, build systems, and achieve breakthrough results." },
      { section_type: "text", title: "Scope of Work", content: "Outline the coaching engagement deliverables here..." },
      { section_type: "text", title: "Timeline & Milestones", content: "Week 1-2: Discovery & Assessment\nWeek 3-8: Coaching Sessions\nWeek 9-12: Implementation & Review" },
      { section_type: "text", title: "Terms & Conditions", content: "Payment is due within 14 days of acceptance. Cancellation requires 48-hour notice for rescheduling." },
    ],
  },
  compliance: {
    sections: [
      { section_type: "text", title: "About Focused Driven Compliance", content: "We specialize in HR compliance, DODD audits, and policy development for organizations that serve vulnerable populations." },
      { section_type: "text", title: "Compliance Audit Scope", content: "Detail the compliance review areas here..." },
      { section_type: "text", title: "Deliverables", content: "1. Compliance gap analysis report\n2. Policy manual updates\n3. Staff training sessions\n4. Follow-up audit" },
      { section_type: "text", title: "Terms & Conditions", content: "50% deposit required upon acceptance. Balance due upon project completion." },
    ],
  },
  speaking: {
    sections: [
      { section_type: "text", title: "Speaker Bio", content: "Dr. Lyman Montgomery is a dynamic keynote speaker with 30+ years of experience engaging audiences on leadership, faith, and professional development." },
      { section_type: "text", title: "Presentation Details", content: "Topic, duration, and format details here..." },
      { section_type: "text", title: "Travel & Logistics", content: "Travel, accommodation, and AV requirements..." },
      { section_type: "text", title: "Terms & Conditions", content: "Non-refundable deposit of 50% secures the date. Balance due 7 days prior to event." },
    ],
  },
};

interface Section { id?: string; section_type: string; title: string; content: string; sort_order: number }
interface LineItem { id?: string; description: string; quantity: number; unit_price_cents: number; discount_pct: number; sort_order: number; item_type: string; duration: string }

const ProposalComposer = ({ proposalId, onClose, onSaved, defaultData }: Props) => {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryGenerating, setSummaryGenerating] = useState(false);
  const [templateType, setTemplateType] = useState("coaching");
  const [clientId, setClientId] = useState<string | null>(null);
  const [addingNewClient, setAddingNewClient] = useState(false);
  const [clientPopoverOpen, setClientPopoverOpen] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientCompany, setNewClientCompany] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [ttsOverview, setTtsOverview] = useState("");
  const [demoAudioUrl, setDemoAudioUrl] = useState("");
  const [demoDate, setDemoDate] = useState("");
  const [sections, setSections] = useState<Section[]>([]);
  const [lineItems, setLineItems] = useState<LineItem[]>([
    { description: "", quantity: 1, unit_price_cents: 0, discount_pct: 0, sort_order: 0, item_type: "service", duration: "one_time" },
  ]);

  const { data: clients } = useQuery({
    queryKey: ["clients-list"],
    queryFn: async () => {
      const { data } = await supabase.from("clients").select("id, name, company").order("name");
      return data || [];
    },
  });

  // Load existing proposal
  useEffect(() => {
    if (!proposalId) return;
    const load = async () => {
      const [{ data: proposal }, { data: secs }, { data: items }] = await Promise.all([
        supabase.from("proposals").select("*").eq("id", proposalId).single(),
        supabase.from("proposal_sections").select("*").eq("proposal_id", proposalId).order("sort_order"),
        supabase.from("proposal_line_items").select("*").eq("proposal_id", proposalId).order("sort_order"),
      ]);
      if (proposal) {
        setTitle(proposal.title);
        setSummary(proposal.summary || "");
        setTemplateType(proposal.template_type);
        setClientId(proposal.client_id);
        setValidUntil(proposal.valid_until || "");
        setTtsOverview(proposal.tts_overview || "");
        setDemoAudioUrl(proposal.demo_audio_url || "");
        setDemoDate(proposal.demo_date || "");
      }
      if (secs?.length) setSections(secs.map((s: any) => ({ ...s })));
      if (items?.length) setLineItems(items.map((i: any) => ({ ...i })));
    };
    load();
  }, [proposalId]);

  // Apply default data for pre-filled proposals
  useEffect(() => {
    if (!defaultData || proposalId) return;
    if (defaultData.title) setTitle(defaultData.title);
    if (defaultData.summary) setSummary(defaultData.summary);
    if (defaultData.templateType) setTemplateType(defaultData.templateType);
    if (defaultData.clientId) setClientId(defaultData.clientId);
    if (defaultData.validUntil) setValidUntil(defaultData.validUntil);
    if (defaultData.sections?.length) {
      setSections(defaultData.sections.map((s, i) => ({ ...s, sort_order: i })));
    }
    if (defaultData.lineItems?.length) {
      setLineItems(defaultData.lineItems.map((item, i) => ({ ...item, sort_order: i })));
    }
  }, [defaultData, proposalId]);

  const applyTemplate = (type: string) => {
    setTemplateType(type);
    const t = TEMPLATES[type];
    if (t) {
      setSections(t.sections.map((s, i) => ({ ...s, sort_order: i })));
    }
  };

  const total = lineItems.reduce((sum, item) => {
    const subtotal = item.quantity * item.unit_price_cents;
    return sum + subtotal * (1 - item.discount_pct / 100);
  }, 0);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Not authenticated");

      // Create new client if adding manually
      let resolvedClientId = clientId;
      if (addingNewClient && newClientName.trim()) {
        const { data: newClient, error: clientError } = await supabase
          .from("clients")
          .insert({ name: newClientName.trim(), email: newClientEmail.trim() || null, company: newClientCompany.trim() || null })
          .select("id")
          .single();
        if (clientError) throw clientError;
        resolvedClientId = newClient.id;
        queryClient.invalidateQueries({ queryKey: ["clients-list"] });
      }

      let pId = proposalId;

      if (pId) {
        const { error } = await supabase.from("proposals").update({
          title, summary: summary || null, template_type: templateType,
          client_id: resolvedClientId, valid_until: validUntil || null,
          tts_overview: ttsOverview || null, demo_audio_url: demoAudioUrl || null, demo_date: demoDate || null,
        }).eq("id", pId);
        if (error) throw error;

        // Delete and re-insert sections & items
        await supabase.from("proposal_sections").delete().eq("proposal_id", pId);
        await supabase.from("proposal_line_items").delete().eq("proposal_id", pId);
      } else {
        const { data, error } = await supabase.from("proposals").insert({
          title, summary: summary || null, template_type: templateType,
          client_id: resolvedClientId, valid_until: validUntil || null,
          created_by: session.user.id,
          tts_overview: ttsOverview || null, demo_audio_url: demoAudioUrl || null, demo_date: demoDate || null,
        }).select("id").single();
        if (error) throw error;
        pId = data.id;
      }

      if (sections.length) {
        const { error } = await supabase.from("proposal_sections").insert(
          sections.map((s, i) => ({
            proposal_id: pId!,
            section_type: s.section_type,
            title: s.title,
            content: s.content,
            sort_order: i,
          }))
        );
        if (error) throw error;
      }

      const validItems = lineItems.filter(i => i.description.trim());
      if (validItems.length) {
        const { error } = await supabase.from("proposal_line_items").insert(
          validItems.map((item, i) => ({
            proposal_id: pId!,
            description: item.description,
            quantity: item.quantity,
            unit_price_cents: item.unit_price_cents,
            discount_pct: item.discount_pct,
            sort_order: i,
            item_type: item.item_type || "service",
          }))
        );
        if (error) throw error;
      }
    },
    onSuccess: () => {
      toast.success("Proposal saved!");
      onSaved();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handlePrintPdf = () => {
    const clientName = clients?.find((c: any) => c.id === clientId)?.name || "Client";
    const durationLabel = (d: string) => ({ one_time: "One Time", monthly: "Monthly", quarterly: "Quarterly", yearly: "Yearly" }[d] || d);
    const printWindow = window.open("", "_blank");
    if (!printWindow) { toast.error("Pop-up blocked. Please allow pop-ups."); return; }

    const sectionsHtml = sections.map(s => `<div class="section"><h2>${s.title}</h2><div class="content">${s.content.replace(/\n/g, "<br/>")}</div></div>`).join("");
    const itemsHtml = lineItems.filter(i => i.description.trim()).map(item => {
      const sub = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
      return `<tr>
        <td>${item.description}</td>
        <td>${durationLabel(item.duration)}</td>
        <td class="right">${item.quantity}</td>
        <td class="right">$${(item.unit_price_cents / 100).toFixed(2)}</td>
        <td class="right">${item.discount_pct}%</td>
        <td class="right">$${(sub / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
      </tr>`;
    }).join("");

    printWindow.document.write(`<!DOCTYPE html><html><head><title>${title || "Proposal"}</title>
    <style>
      @media print { @page { margin: 0.75in; } }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: Georgia, 'Times New Roman', serif; color: #1a1a1a; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
      .header { text-align: center; border-bottom: 2px solid #b8860b; padding-bottom: 20px; margin-bottom: 30px; }
      .header h1 { font-size: 24px; color: #1a1a1a; margin-bottom: 4px; }
      .header .subtitle { font-size: 14px; color: #666; }
      .meta { display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 13px; color: #444; }
      .meta div { flex: 1; }
      .section { margin-bottom: 24px; }
      .section h2 { font-size: 16px; color: #b8860b; border-bottom: 1px solid #e5e5e5; padding-bottom: 6px; margin-bottom: 10px; }
      .section .content { font-size: 13px; }
      .summary { background: #faf8f0; padding: 16px; border-left: 3px solid #b8860b; margin-bottom: 30px; font-size: 13px; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
      th { text-align: left; border-bottom: 2px solid #b8860b; padding: 8px 6px; font-size: 12px; color: #666; text-transform: uppercase; }
      td { padding: 8px 6px; border-bottom: 1px solid #e5e5e5; }
      .right { text-align: right; }
      .total-row td { border-top: 2px solid #1a1a1a; font-weight: bold; font-size: 15px; }
      .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #999; border-top: 1px solid #e5e5e5; padding-top: 16px; }
      .valid { margin-top: 20px; font-size: 12px; color: #666; text-align: center; }
    </style></head><body>
      <div class="header">
        <h1>${title || "Proposal"}</h1>
        <div class="subtitle">Prepared for ${clientName} | ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>
      </div>
      ${summary ? `<div class="summary">${summary}</div>` : ""}
      <div class="meta">
        <div><strong>Template:</strong> ${templateType.charAt(0).toUpperCase() + templateType.slice(1)}</div>
        ${validUntil ? `<div style="text-align:right"><strong>Valid Until:</strong> ${new Date(validUntil).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>` : ""}
      </div>
      ${sectionsHtml}
      ${itemsHtml ? `<div class="section"><h2>Pricing</h2>
        <table>
          <thead><tr><th>Description</th><th>Duration</th><th class="right">Qty</th><th class="right">Unit Price</th><th class="right">Disc</th><th class="right">Subtotal</th></tr></thead>
          <tbody>${itemsHtml}
            <tr class="total-row"><td colspan="5" class="right">Total</td><td class="right">$${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td></tr>
          </tbody>
        </table>
      </div>` : ""}
      ${validUntil ? `<div class="valid">This proposal is valid until ${new Date(validUntil).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</div>` : ""}
      <div class="footer">Focused Driven Compliance &bull; Dr. Lyman Montgomery</div>
    </body></html>`);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 500);
  };

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-display font-bold">
          {proposalId ? "Edit Proposal" : "New Proposal"}
        </h1>
        <div className="ml-auto flex gap-2">
          <Button variant="outline" onClick={() => handlePrintPdf()} className="gap-2">
            <Printer className="w-4 h-4" />
            Print / PDF
          </Button>
          <Button onClick={() => saveMutation.mutate()} disabled={!title.trim() || saveMutation.isPending} className="btn-premium gap-2">
            <Save className="w-4 h-4" />
            {saveMutation.isPending ? "Saving..." : "Save Proposal"}
          </Button>
        </div>
      </div>

      {/* Meta */}
      <Card className="mb-6">
        <CardHeader><CardTitle className="text-base">Proposal Details</CardTitle></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label>Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Executive Coaching Engagement" />
          </div>
          <div>
            <Label>Template</Label>
            <Select value={templateType} onValueChange={v => { if (!proposalId) applyTemplate(v); else setTemplateType(v); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="coaching">Coaching</SelectItem>
                <SelectItem value="compliance">Compliance</SelectItem>
                <SelectItem value="speaking">Speaking</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <Label>Client</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 text-xs gap-1"
                onClick={() => { setAddingNewClient(!addingNewClient); if (!addingNewClient) setClientId(null); }}
              >
                {addingNewClient ? "Select existing" : <><Plus className="w-3 h-3" /> Add new</>}
              </Button>
            </div>
            {addingNewClient ? (
              <div className="grid gap-2 sm:grid-cols-3">
                <Input value={newClientName} onChange={e => setNewClientName(e.target.value)} placeholder="Full name *" />
                <Input value={newClientEmail} onChange={e => setNewClientEmail(e.target.value)} placeholder="Email" type="email" />
                <Input value={newClientCompany} onChange={e => setNewClientCompany(e.target.value)} placeholder="Company" />
              </div>
            ) : (
              <Popover open={clientPopoverOpen} onOpenChange={setClientPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" className="w-full justify-between font-normal">
                    {clientId
                      ? (() => { const c = clients?.find((c: any) => c.id === clientId); return c ? `${c.name}${c.company ? ` (${c.company})` : ""}` : "Select client..."; })()
                      : "Select client..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandInput placeholder="Search clients..." />
                    <CommandList>
                      <CommandEmpty>No clients found.</CommandEmpty>
                      <CommandGroup>
                        {clients?.map((c: any) => (
                          <CommandItem
                            key={c.id}
                            value={`${c.name} ${c.company || ""}`}
                            onSelect={() => { setClientId(c.id); setClientPopoverOpen(false); }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", clientId === c.id ? "opacity-100" : "opacity-0")} />
                            {c.name}{c.company ? ` (${c.company})` : ""}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            )}
          </div>
          <div>
            <Label>Valid Until</Label>
            <Input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between mb-1">
              <Label>Summary</Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-6 text-xs gap-1 text-accent"
                disabled={summaryGenerating || !title.trim()}
                onClick={async () => {
                  setSummaryGenerating(true);
                  try {
                    const clientName = clients?.find((c: any) => c.id === clientId)?.name || "the client";
                    const resp = await supabase.functions.invoke("engagement-ai", {
                      body: {
                        type: "marketing-agent",
                        agentName: "Summary Writer",
                        agentRole: "Proposal Summary Specialist",
                        agentTitle: "Summary Writer",
                        prompt: `Write a concise 2-3 sentence professional proposal summary for: "${title}". Template type: ${templateType}. Client: ${clientName}. Keep it direct, professional, and compelling. Do NOT use em dashes. Output ONLY the summary text, no headers or labels.`,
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
                            if (c) { fullText += c; setSummary(fullText); }
                          } catch {}
                        }
                      }
                    }
                    toast.success("Summary generated");
                  } catch {
                    toast.error("Failed to generate summary");
                  } finally {
                    setSummaryGenerating(false);
                  }
                }}
              >
                {summaryGenerating ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                {summaryGenerating ? "Generating..." : "AI Generate"}
              </Button>
            </div>
            <Textarea value={summary} onChange={e => setSummary(e.target.value)} placeholder="Brief proposal overview..." rows={2} />
          </div>
          <div className="sm:col-span-2">
            <Label>TTS Overview</Label>
            <Textarea value={ttsOverview} onChange={e => setTtsOverview(e.target.value)} placeholder="Describe the Text-to-Speech capabilities included..." rows={3} />
          </div>
          <div>
            <Label>Demo Audio URL</Label>
            <Input value={demoAudioUrl} onChange={e => setDemoAudioUrl(e.target.value)} placeholder="https://...mp3" />
          </div>
          <div>
            <Label>Demo Date</Label>
            <Input type="date" value={demoDate} onChange={e => setDemoDate(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {/* AI Assistant */}
      <div className="mb-6">
        <DocumentAIAssistant
          documentType="proposal"
          context={{ title, templateType, clientName: clients?.find((c: any) => c.id === clientId)?.name }}
          onInsertText={(text) => {
            setSections([...sections, { section_type: "text", title: "AI Generated", content: text, sort_order: sections.length }]);
          }}
        />
      </div>

      {/* Sections */}
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Content Sections</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setSections([...sections, { section_type: "text", title: "", content: "", sort_order: sections.length }])}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Section
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {!sections.length && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Select a template above to auto-fill sections, or add manually.
            </p>
          )}
          {sections.map((sec, idx) => (
            <div key={idx} className="border border-border rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-muted-foreground/40" />
                <span className="text-xs font-semibold text-muted-foreground">§{idx + 1}</span>
                <Input
                  value={sec.title}
                  onChange={e => { const n = [...sections]; n[idx].title = e.target.value; setSections(n); }}
                  placeholder="Section title"
                  className="flex-1 h-8 text-sm font-semibold"
                />
                <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive"
                  onClick={() => setSections(sections.filter((_, i) => i !== idx))}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Textarea
                value={sec.content}
                onChange={e => { const n = [...sections]; n[idx].content = e.target.value; setSections(n); }}
                placeholder="Section content..."
                rows={4}
                className="text-sm"
              />
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Pricing Table */}
      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Pricing</CardTitle>
          <Button variant="outline" size="sm" onClick={() => setLineItems([...lineItems, { description: "", quantity: 1, unit_price_cents: 0, discount_pct: 0, sort_order: lineItems.length, item_type: "service", duration: "one_time" }])}>
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                 <tr className="border-b border-border text-muted-foreground text-left">
                    <th className="pb-2 font-medium">Description</th>
                    <th className="pb-2 font-medium w-28">Type</th>
                    <th className="pb-2 font-medium w-28">Duration</th>
                    <th className="pb-2 font-medium w-20 text-right">Qty</th>
                    <th className="pb-2 font-medium w-28 text-right">Unit Price</th>
                    <th className="pb-2 font-medium w-20 text-right">Disc %</th>
                    <th className="pb-2 font-medium w-28 text-right">Subtotal</th>
                    <th className="pb-2 w-10"></th>
                 </tr>
              </thead>
              <tbody>
                {lineItems.map((item, idx) => {
                  const sub = item.quantity * item.unit_price_cents * (1 - item.discount_pct / 100);
                  return (
                    <tr key={idx} className="border-b border-border/50">
                      <td className="py-2 pr-2">
                        <Input value={item.description} onChange={e => { const n = [...lineItems]; n[idx].description = e.target.value; setLineItems(n); }}
                          placeholder="Service or deliverable" className="h-8 text-sm" />
                      </td>
                      <td className="py-2 pr-2">
                        <Select value={item.item_type} onValueChange={v => { const n = [...lineItems]; n[idx].item_type = v; setLineItems(n); }}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="service">Service</SelectItem>
                            <SelectItem value="coaching">Coaching</SelectItem>
                            <SelectItem value="software">Software</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-2 pr-2">
                        <Select value={item.duration} onValueChange={v => { const n = [...lineItems]; n[idx].duration = v; setLineItems(n); }}>
                          <SelectTrigger className="h-8 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="one_time">One Time</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="quarterly">Quarterly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="py-2 pr-2">
                        <Input type="number" min={1} value={item.quantity} onChange={e => { const n = [...lineItems]; n[idx].quantity = Number(e.target.value); setLineItems(n); }}
                          className="h-8 text-sm text-right" />
                      </td>
                      <td className="py-2 pr-2">
                        <Input type="number" min={0} step={0.01} value={(item.unit_price_cents / 100).toFixed(2)} onChange={e => { const n = [...lineItems]; n[idx].unit_price_cents = Math.round(Number(e.target.value) * 100); setLineItems(n); }}
                          className="h-8 text-sm text-right" />
                      </td>
                      <td className="py-2 pr-2">
                        <Input type="number" min={0} max={100} value={item.discount_pct} onChange={e => { const n = [...lineItems]; n[idx].discount_pct = Number(e.target.value); setLineItems(n); }}
                          className="h-8 text-sm text-right" />
                      </td>
                      <td className="py-2 text-right font-medium">${(sub / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}</td>
                      <td className="py-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:text-destructive"
                          onClick={() => setLineItems(lineItems.filter((_, i) => i !== idx))}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={6} className="pt-3 text-right font-semibold">Total</td>
                  <td className="pt-3 text-right font-bold text-accent text-base">
                    ${(total / 100).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </td>
                  <td></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};

export default ProposalComposer;
