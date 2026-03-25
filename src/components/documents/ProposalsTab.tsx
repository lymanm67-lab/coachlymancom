import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, Eye, Copy, Send, Trash2, FileText, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import ProposalComposer from "@/components/proposals/ProposalComposer";

const statusColors: Record<string, string> = {
  draft: "bg-muted text-muted-foreground",
  sent: "bg-blue-500/20 text-blue-400",
  viewed: "bg-amber-500/20 text-amber-400",
  accepted: "bg-emerald-500/20 text-emerald-400",
  declined: "bg-destructive/20 text-destructive",
};

const DONNIKA_PROPOSAL_DATA = {
  title: "Compliance & Growth Support Proposal — TLC Homes",
  summary: "This proposal outlines two service options for Donnika Christian of TLC Homes (1448 Osage Ave, Akron, OH 44305), a recently inherited home health care agency. Following our discovery meeting, we are pleased to offer a 12-month coaching program and Focus OS software onboarding to address compliance concerns, operational challenges, and growth beyond the current two-client base.",
  templateType: "compliance",
  clientId: "6394be3c-54c4-493e-8bd9-4fac8f718794",
  validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  sections: [
    {
      section_type: "text",
      title: "About Focused Driven Compliance",
      content: "Focused Driven Compliance, led by Dr. Lyman Montgomery, specializes in HR compliance, DODD audits, agency operations, and policy development for organizations serving vulnerable populations. With 30+ years of experience, we help agencies start, sustain, and scale with confidence."
    },
    {
      section_type: "text",
      title: "Client Background",
      content: "Donnika Christian recently inherited TLC Homes, located at 1448 Osage Ave, Akron, OH 44305, a waiver services agency originally established in 2012 by her late mother. Donnika relocated from Texas and is navigating the transition into agency leadership while managing compliance requirements, day-to-day operations, and plans for growth beyond the current two-client base.\n\nKey challenges identified:\n- Geographic distance from the agency (based in Texas)\n- Learning DODD compliance and regulatory requirements\n- Day-to-day operational management\n- Maximizing billing opportunities\n- Expanding client base beyond current two clients\n- Clarifying business structure (S-Corp, C-Corp, LLC) and payroll setup\n- Pending state approval for Designated Operating Officer (DOO) status"
    },
    {
      section_type: "text",
      title: "Coaching Program (12 Months)",
      content: "12-month coaching engagement including:\n- Regular guidance and coaching sessions (bi-weekly or as needed)\n- Full Focus OS software access included\n- DODD compliance coaching and inspection preparation\n- Operational best practices training\n- Growth strategy development\n- Client acquisition and billing optimization guidance\n- Performance-based contract review milestones\n- Flexibility for business partner participation\n\nInvestment: $500/month for 12 months ($6,000 total)"
    },
    {
      section_type: "text",
      title: "Focus OS Software Onboarding (12 Months)",
      content: "12-month guided software onboarding including:\n- Command Center for agency management\n- Growth Playbook with customized tools\n- Billing calculations and optimization\n- Automatic rule change updates\n- Hiring procedures and background check tracking\n- Calendar and project tracking\n- OTS tracking\n- Training resources library\n- Onboarding support and setup assistance\n\nInvestment: $166.16/month for 12 months ($1,993.92 total)"
    },
    {
      section_type: "text",
      title: "Next Steps",
      content: "1. Review and accept this proposal\n2. Execute service agreement and schedule initial coaching session\n3. Complete Focus OS software onboarding and setup\n4. Print and review DODD rules and regulations from state website\n5. Await state response regarding DOO approval and agency status\n6. Begin background check process for sister (future DOO/assistant DOO role)\n7. Designate local point of contact as agency supervisor for compliance\n8. Confirm business structure and payroll setup with accountant"
    },
    {
      section_type: "text",
      title: "Terms & Conditions",
      content: "- Term: 12 months from date of acceptance\n- Coaching: $500/month, invoiced monthly, due within 14 days\n- Software Onboarding: $166.16/month, invoiced monthly, due within 14 days\n- Cancellation requires 48-hour notice for session rescheduling\n- Early termination subject to 30-day written notice\n- All services include confidentiality protections\n- Agency address: 1448 Osage Ave, Akron, OH 44305"
    },
  ],
  lineItems: [
    { description: "Coaching Program (12-month engagement)", quantity: 12, unit_price_cents: 50000, discount_pct: 0, item_type: "coaching", duration: "monthly" },
    { description: "Focus OS Software Onboarding (12-month)", quantity: 12, unit_price_cents: 16616, discount_pct: 0, item_type: "software", duration: "monthly" },
  ],
};

const ProposalsTab = () => {
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [prefillData, setPrefillData] = useState<typeof DONNIKA_PROPOSAL_DATA | undefined>(undefined);

  // Auto-open with Donnika's proposal data only if not already saved
  useEffect(() => {
    const checkExisting = async () => {
      const { data } = await supabase
        .from("proposals")
        .select("id")
        .eq("title", DONNIKA_PROPOSAL_DATA.title)
        .limit(1);
      if (!data?.length) {
        setPrefillData(DONNIKA_PROPOSAL_DATA);
        setCreating(true);
      }
    };
    checkExisting();
  }, []);

  const { data: proposals, isLoading } = useQuery({
    queryKey: ["proposals"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("proposals")
        .select("*, clients(name, company)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("proposals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success("Proposal deleted");
    },
  });

  const copyShareLink = (token: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/proposal/${token}`);
    toast.success("Share link copied!");
  };

  const sendProposal = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("proposals")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success("Proposal marked as sent");
    },
  });

  if (editingId || creating) {
    return (
      <ProposalComposer
        proposalId={editingId}
        onClose={() => { setEditingId(null); setCreating(false); setPrefillData(undefined); }}
        onSaved={() => {
          setEditingId(null);
          setCreating(false);
          setPrefillData(undefined);
          queryClient.invalidateQueries({ queryKey: ["proposals"] });
        }}
        defaultData={prefillData}
      />
    );
  }

  return (
    <>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setCreating(true)} className="btn-premium gap-2">
          <Plus className="w-4 h-4" /> New Proposal
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !proposals?.length ? (
        <Card className="text-center py-16">
          <CardContent>
            <FileText className="w-12 h-12 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground">No proposals yet. Create your first one!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {proposals.map((p: any) => (
            <Card key={p.id} className="hover:border-accent/30 transition-colors">
              <CardContent className="flex items-center gap-4 p-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold truncate">{p.title}</h3>
                    <Badge className={statusColors[p.status] || ""} variant="secondary">{p.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {(p.clients as any)?.company || (p.clients as any)?.name || "No client"} ·{" "}
                    {format(new Date(p.created_at), "MMM d, yyyy")}
                    {p.valid_until && ` · Expires ${format(new Date(p.valid_until), "MMM d")}`}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button variant="ghost" size="icon" onClick={() => setEditingId(p.id)} title="Edit"><Eye className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => {
                    if (p.status === 'draft') {
                      toast.info("Send the proposal first to preview the client view. Opening editor instead.");
                      setEditingId(p.id);
                    } else {
                      window.open(`/proposal/${p.share_token}`, '_blank');
                    }
                  }} title="Preview"><ExternalLink className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => copyShareLink(p.share_token)} title="Copy link"><Copy className="w-4 h-4" /></Button>
                  {p.status === "draft" && (
                    <Button variant="ghost" size="icon" onClick={() => sendProposal.mutate(p.id)} title="Mark sent"><Send className="w-4 h-4" /></Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate(p.id)} title="Delete" className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
};

export default ProposalsTab;
