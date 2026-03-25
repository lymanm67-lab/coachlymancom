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
      content: "Focused Driven Compliance, led by Dr. Lyman Montgomery, specializes in HR compliance, DODD audits, agency operations, and policy development for organizations serving vulnerable populations. With 30+ years of experience, we help agencies start, sustain, and scale with confidence.\n\nOur mission is rooted in preserving family legacies and supporting Black owned businesses through strategic planning, compliance systems, and hands on coaching that bridges the gap between where you are and where you want to be."
    },
    {
      section_type: "text",
      title: "Understanding Your Challenge",
      content: "After our discovery meeting, we identified several critical areas that require immediate and sustained attention for TLC Homes:\n\n1. Leadership Transition: You recently inherited TLC Homes following the passing of your mother, who operated the agency since 2012. Transitioning from a different business background into waiver services leadership is a significant shift that requires targeted guidance.\n\n2. Geographic Distance: Managing an Akron based agency while residing in Texas creates operational blind spots. You need reliable systems and a local compliance structure to ensure nothing falls through the cracks.\n\n3. Compliance Exposure: The agency has operated informally in some areas. With DODD rule changes happening frequently, getting ahead of compliance gaps before a review is essential to protecting the business.\n\n4. Growth Ceiling: With only two current clients, the agency is under capacity. Expanding to a third client and eventually scaling to one or two group homes requires a deliberate growth strategy, not guesswork.\n\n5. Business Structure Clarity: Questions around S Corp vs. C Corp vs. LLC status, payroll setup, and tax efficiency need to be resolved to protect your family's wealth and legacy.\n\n6. DOO Designation: Your pending state approval as Designated Operating Officer, combined with the need for a qualified local point of contact, adds urgency to building the right team structure."
    },
    {
      section_type: "text",
      title: "Why Focused Driven Compliance",
      content: "We are not a generic consulting firm. Here is what sets us apart:\n\nProven Track Record: Our clients have a 100% review pass rate when following our compliance preparation system, including the 90 day preparedness checklist and automated plan of correction tools.\n\nSpecialized Expertise: We focus exclusively on agencies serving vulnerable populations, with deep knowledge of DODD regulations, waiver services, and group home operations.\n\nPurpose Built Technology: Focus OS is not off the shelf software. It was designed specifically for agencies like yours, with billing calculators, automatic rule change alerts, hiring checklists, and inspection preparation tools.\n\nLegacy Focused: We have a particular commitment to helping African American business owners preserve generational wealth through proper succession planning, compliance, and strategic growth.\n\nResults From Real Clients: Agencies we have worked with have grown from small, under capacity operations to thriving businesses with multiple homes and full compliance standing. Our 6 month process has helped dozens of providers track success metrics and scale confidently."
    },
    {
      section_type: "text",
      title: "Coaching Program (12 Months)",
      content: "A hands on, high touch coaching engagement designed to walk you through every stage of stabilizing and growing TLC Homes:\n\n- Bi weekly coaching sessions with Dr. Montgomery (flexible scheduling for business partner participation)\n- Full Focus OS software access included throughout the engagement\n- DODD compliance coaching and simulated inspection preparation\n- Operational playbook development for remote agency management\n- Client acquisition strategy and billing optimization guidance\n- Business structure review and tax efficiency planning\n- Team building guidance, including background check process for future DOO/assistant DOO roles\n- Performance based contract review milestones. Once you secure 2 to 3 additional clients, we revisit the engagement scope together\n\nInvestment: $500/month for 12 months ($6,000 total)"
    },
    {
      section_type: "text",
      title: "Focus OS Software Onboarding (12 Months)",
      content: "Your dedicated operational command center, purpose built for waiver service agencies:\n\n- Command Center for centralized agency management and oversight\n- Growth Playbook with customized tools for your specific agency type\n- Billing calculations and revenue optimization dashboards\n- Automatic DODD rule change updates so you are never caught off guard\n- Hiring procedures, background check tracking, and onboarding workflows\n- Calendar, project tracking, and OTS tracking\n- 90 day inspection preparedness checklist\n- Automated plan of correction creator\n- Training resource library for staff development\n- Dedicated onboarding support and setup assistance\n\nInvestment: $166.16/month for 12 months ($1,993.92 total)"
    },
    {
      section_type: "text",
      title: "Your Personalized Roadmap",
      content: "Here is what the first 90 days look like when we work together:\n\nMonth 1, Foundation:\n- Complete Focus OS onboarding and agency profile setup\n- Conduct compliance gap analysis and identify priority fixes\n- Review and clarify business structure with your accountant\n- Begin background check process for your sister\n- Establish local point of contact (team lead/supervisor) for compliance\n\nMonth 2, Stabilization:\n- Implement compliance fixes and documentation updates\n- Review DODD rules and regulations together\n- Optimize billing for current two clients\n- Develop client acquisition strategy for third client\n- Simulated inspection walkthrough\n\nMonth 3, Growth:\n- Pursue third client with confidence in compliance standing\n- Monitor DOO approval status and adjust team structure as needed\n- Review performance metrics and adjust coaching focus areas\n- Begin planning for potential second group home\n\nMonths 4 to 12: Continued coaching, quarterly performance reviews, and scaling support as your agency grows."
    },
    {
      section_type: "text",
      title: "Next Steps",
      content: "1. Review and accept this proposal\n2. Execute service agreement and schedule initial coaching session\n3. Complete Focus OS software onboarding and setup\n4. Print and review DODD rules and regulations from state website\n5. Await state response regarding DOO approval and agency status\n6. Begin background check process for sister (future DOO/assistant DOO role)\n7. Designate local point of contact as agency supervisor for compliance\n8. Confirm business structure and payroll setup with accountant"
    },
    {
      section_type: "text",
      title: "Terms & Conditions",
      content: "- Term: 12 months from date of acceptance\n- Coaching: $500/month, invoiced monthly, due within 14 days\n- Software Onboarding: $166.16/month, invoiced monthly, due within 14 days\n- Cancellation requires 48 hour notice for session rescheduling\n- Early termination subject to 30 day written notice\n- Performance based contract review upon securing 2 to 3 additional clients\n- All services include confidentiality protections\n- Agency address: 1448 Osage Ave, Akron, OH 44305"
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
                  <Button variant="ghost" size="icon" onClick={() => window.open(`/proposal/${p.share_token}`, '_blank')} title="Preview"><ExternalLink className="w-4 h-4" /></Button>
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
