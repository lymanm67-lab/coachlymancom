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
  title: "Compliance & Growth Support Proposal, TLC Homes",
  summary: "This proposal outlines two service options for Donnika Christian of TLC Homes (1448 Osage Ave, Akron, OH 44305), a recently inherited home health care agency. Following our discovery meeting, we are pleased to offer a 12-month coaching program and Focus OS software onboarding to address compliance concerns, operational challenges, and growth beyond the current two-client base.",
  templateType: "compliance",
  clientId: "6394be3c-54c4-493e-8bd9-4fac8f718794",
  validUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  sections: [
    {
      section_type: "text",
      title: "About Focused Driven Compliance",
      content: "Focused Driven Compliance was founded on a simple belief: every agency serving vulnerable populations deserves access to world-class compliance guidance, not just the large organizations with deep pockets. Led by Dr. Lyman Montgomery, our firm brings over 30 years of hands-on experience in HR compliance, DODD audits, agency operations, and policy development. We do not just advise from the sidelines. We roll up our sleeves and work alongside agency owners to build systems that last.\n\nOur mission is deeply personal. We are committed to preserving family legacies and empowering Black-owned businesses through strategic planning, compliance infrastructure, and coaching that meets you exactly where you are.\n\n- 30+ years of direct experience in compliance, coaching, and agency operations\n- Specialized focus on waiver services, group homes, and DODD-regulated agencies\n- Proven systems for starting, sustaining, and scaling human service organizations\n- Deep commitment to generational wealth preservation and succession planning"
    },
    {
      section_type: "text",
      title: "Understanding Your Challenge",
      content: "TLC Homes is at a pivotal crossroads. After losing your mother, who built this agency from the ground up in 2012, you stepped into a leadership role that few people are prepared for. You are not just learning a new industry. You are honoring a legacy while navigating real compliance risks, operational gaps, and the pressure to grow. The challenges you face are not unusual for agencies in transition, but they do require a deliberate, structured response.\n\nDuring our discovery meeting, we identified six areas that need immediate and sustained attention. Addressing these in the right order will be the difference between surviving and thriving.\n\n- Leadership Transition: Inheriting an agency from a different business background requires targeted guidance to build confidence and competence in waiver services operations\n- Geographic Distance: Managing an Akron-based agency from Texas creates operational blind spots that demand reliable systems and a local compliance structure\n- Compliance Exposure: Informal practices combined with frequent DODD rule changes put the agency at risk before any review or inspection\n- Growth Ceiling: Operating with only two clients means the agency is under capacity, and expanding requires strategy rather than guesswork\n- Business Structure Clarity: Unresolved questions around entity type, payroll, and tax efficiency directly impact your family's wealth and protection\n- DOO Designation: Pending state approval as Designated Operating Officer, combined with the need for a qualified local point of contact, adds urgency to team building. If approval is delayed, we will adjust the roadmap and identify interim compliance leadership to keep momentum"
    },
    {
      section_type: "text",
      title: "Why Focused Driven Compliance",
      content: "There are many consultants who can hand you a checklist. What makes our approach different is that we stay in the fight with you. We do not disappear after the first engagement. We build the systems, train the people, and provide the technology so that when we do step back, you are standing on solid ground. Our track record speaks for itself, and our tools were designed specifically for agencies like TLC Homes.\n\nWe understand the unique pressures facing African American agency owners, from navigating regulatory environments to building wealth that lasts across generations. That perspective shapes everything we do.\n\n- 100% review pass rate for clients who follow our compliance preparation system\n- Purpose-built Focus OS technology with billing calculators, rule change alerts, and inspection prep tools\n- Exclusive focus on agencies serving vulnerable populations, with deep DODD regulatory knowledge\n- Dedicated commitment to helping Black-owned businesses preserve generational wealth\n- Proven results: agencies we have partnered with have scaled from under capacity to thriving multi-home operations"
    },
    {
      section_type: "text",
      title: "Coaching Program (12 Months)",
      content: "This is not a course you watch and forget. The coaching program is a hands-on, high-touch partnership designed to walk you through every stage of stabilizing and growing TLC Homes. Each session is tailored to where you are right now, whether that means navigating a compliance question, planning for your next client, or working through a business structure decision with your accountant. Your business partner is welcome to join any session as schedules allow.\n\nThe engagement includes built-in flexibility. Once you secure two to three additional clients, we revisit the scope together and adjust based on your momentum.\n\n- Bi-weekly coaching sessions with Dr. Montgomery, scheduled around your availability\n- Full Focus OS software access included for the entire 12-month engagement\n- DODD compliance coaching with simulated inspection preparation\n- Operational playbook development for remote agency management from Texas\n- Client acquisition strategy and billing optimization guidance\n- Business structure review, payroll planning, and tax efficiency coaching\n- Team building guidance including background check process for future DOO and assistant DOO roles\n- Performance-based milestone reviews built into the engagement\n\nInvestment: $500/month for 12 months ($6,000 total)"
    },
    {
      section_type: "text",
      title: "Focus OS Software Onboarding (12 Months)",
      content: "Focus OS is your operational command center, purpose-built for waiver service agencies. It is not generic project management software with a healthcare label slapped on top. Every feature was designed around the real workflows, regulations, and growth challenges that agencies like TLC Homes face every day. From tracking billing to staying ahead of rule changes, Focus OS gives you the visibility and control you need to run your agency with confidence, even from a distance.\n\nThe 12-month onboarding ensures you do not just get the software. You get the support to actually use it.\n\n- Command Center for centralized agency management and real-time oversight\n- Growth Playbook with customized tools built for your specific agency type and goals\n- Billing calculations and revenue optimization dashboards\n- Automatic DODD rule change updates so you are never caught off guard by new requirements\n- Hiring procedures, background check tracking, and staff onboarding workflows\n- Calendar, project tracking, and OTS tracking in one unified view\n- 90-day inspection preparedness checklist and automated plan of correction creator\n- Training resource library for ongoing staff development\n- Dedicated onboarding support and setup assistance throughout the first year\n\nInvestment: $166.16/month for 12 months ($1,993.92 total)"
    },
    {
      section_type: "text",
      title: "12 Month Roadmap: Quick Start to Sustainable Growth",
      content: "This roadmap is designed to give you immediate momentum in the first 30 days, clear milestones every 90 days, and a full year of structured support that builds on itself. Each phase has specific outcomes so you always know where you stand and what comes next.\n\nDays 1 to 30, Quick Start:\nThe first 30 days are about getting your foundation in place fast. We eliminate guesswork and give you clarity on where TLC Homes stands right now.\n\n- Complete Focus OS onboarding, agency profile setup, and software training\n- Conduct a full compliance gap analysis to identify and prioritize urgent fixes\n- Review current billing for both clients and identify missed revenue opportunities\n- Clarify business structure (S Corp, C Corp, LLC) with your accountant and establish payroll\n- Begin background check process for your sister's future DOO or assistant DOO role\n- Designate local point of contact (aunt or team lead) as agency supervisor for compliance\n- Print and review DODD rules and regulations from the state website\n- First two coaching sessions focused on compliance priorities and operational overview\n\nDays 31 to 90, Milestone 1, Stabilization:\nWith the foundation in place, we shift to closing compliance gaps, optimizing what you already have, and preparing for growth.\n\n- Implement all priority compliance fixes and update agency documentation\n- Complete simulated DODD inspection walkthrough to test readiness\n- Optimize billing processes and maximize revenue from current two clients\n- Develop a written client acquisition strategy for securing your third client\n- Review DOO approval status and adjust team structure based on state response\n- Establish remote management systems and communication protocols for Texas-based oversight\n- Milestone review: compliance readiness score, billing optimization results, and growth plan assessment\n\nDays 91 to 180, Milestone 2, Growth Activation:\nYou are now compliance ready and operationally stable. This phase is about controlled growth and building the team infrastructure to support it.\n\n- Begin active pursuit of third client with confidence in compliance standing\n- Implement hiring and onboarding workflows using Focus OS for new staff as needed\n- Develop training protocols for existing and future team members\n- Begin planning for potential second group home including location, licensing, and staffing requirements\n- Refine remote management playbook based on first 90 days of real-world experience\n- Performance-based contract review: assess progress, adjust coaching scope if 2 to 3 new clients secured\n- Milestone review: client count, revenue growth, team readiness, and compliance standing\n\nDays 181 to 270, Milestone 3, Scaling Systems:\nWith growth underway, we focus on building the systems and processes that let TLC Homes run efficiently without you being involved in every detail.\n\n- Systematize daily operations so the agency runs smoothly with local team leadership\n- Develop standard operating procedures for all core functions\n- Evaluate second group home feasibility based on financial performance and market demand\n- Advance your sister's qualifications and timeline toward DOO or assistant DOO readiness\n- Implement staff performance tracking and accountability systems\n- Review and update compliance documentation for any mid-year DODD rule changes\n- Milestone review: operational efficiency metrics, SOP completion, and expansion readiness\n\nDays 271 to 365, Milestone 4, Legacy and Independence:\nThe final quarter is about ensuring TLC Homes can sustain its growth and compliance standing independently, honoring the legacy your mother built.\n\n- Conduct comprehensive year-end compliance audit and address any remaining gaps\n- Finalize succession and leadership development plan for long-term agency continuity\n- Complete second group home launch plan or confirm timeline for next fiscal year\n- Review all financial performance data and set Year 2 revenue and growth targets\n- Transition from active coaching to advisory support, ensuring you have the tools and confidence to lead independently\n- Celebrate your progress and document the transformation from Day 1 to Day 365\n- Milestone review: full-year performance summary, compliance standing, growth achieved, and Year 2 plan"
    },
    {
      section_type: "text",
      title: "Next Steps",
      content: "Getting started is simple. Once you accept this proposal, we move immediately into the Quick Start phase so you begin seeing results in the first 30 days. There is no waiting period and no lengthy onboarding process. We meet you where you are and start building from there.\n\n- Review and accept this proposal\n- Execute service agreement and schedule your first coaching session\n- Complete Focus OS software onboarding and agency profile setup\n- Print and review DODD rules and regulations from the state website\n- Await state response regarding DOO approval and agency status\n- Begin background check process for your sister\n- Designate local point of contact as agency supervisor for compliance\n- Confirm business structure and payroll setup with your accountant"
    },
    {
      section_type: "text",
      title: "Terms & Conditions",
      content: "This agreement is structured to protect both parties while giving you the flexibility to grow at your own pace. The performance-based review at the midpoint ensures the engagement always reflects where your agency is, not where it started.\n\n- Term: 12 months from date of acceptance\n- Coaching: $500/month, invoiced monthly, due within 14 days of invoice date\n- Software Onboarding: $166.16/month, invoiced monthly, due within 14 days of invoice date\n- Session rescheduling requires 48-hour advance notice\n- Early termination subject to 30-day written notice\n- Performance-based contract review upon securing 2 to 3 additional clients\n- All services and communications are protected by confidentiality provisions\n- Agency address: 1448 Osage Ave, Akron, OH 44305"
    },
  ],
  lineItems: [
    { description: "Coaching Program (12-month engagement)", quantity: 12, unit_price_cents: 50000, discount_pct: 0, item_type: "coaching", duration: "monthly" },
    { description: "Focus OS Software Onboarding (12-month)", quantity: 12, unit_price_cents: 16616, discount_pct: 0, item_type: "software", duration: "monthly" },
  ],
};

interface ProposalsTabProps {
  templateData?: any;
  onTemplateConsumed?: () => void;
}

const ProposalsTab = ({ templateData, onTemplateConsumed }: ProposalsTabProps) => {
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
        .ilike("title", "%Compliance & Growth Support Proposal%TLC Homes%")
        .limit(1);
      if (!data?.length) {
        setPrefillData(DONNIKA_PROPOSAL_DATA);
        setCreating(true);
      }
    };
    checkExisting();
  }, []);

  // Open composer when template data arrives
  useEffect(() => {
    if (templateData) {
      setPrefillData(templateData);
      setCreating(true);
      onTemplateConsumed?.();
    }
  }, [templateData]);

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
      const { data, error } = await supabase.functions.invoke("send-proposal-email", {
        body: { proposalId: id },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["proposals"] });
      toast.success(data?.message || "Proposal sent to client!");
    },
    onError: (err: any) => {
      toast.error(err.message || "Failed to send proposal");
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
