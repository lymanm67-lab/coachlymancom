import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Copy, Save, Mail, MessageSquare, Send } from "lucide-react";
import { logActivity } from "./activityLog";
import { buildMailtoUrl, buildSmsUrl, buildSubject, openInNewTab, splitSubjectAndBody } from "./sendActions";
import type { Opportunity, BrandLane } from "./types";

const TYPES = [
  { value: "outreach-email", label: "Outreach Email" },
  { value: "dm-script", label: "DM Script" },
  { value: "follow-up", label: "Follow-Up Sequence" },
  { value: "guest-pitch", label: "Podcast Guest Pitch" },
  { value: "webinar-proposal", label: "Webinar Proposal" },
  { value: "audience-fit-summary", label: "Audience Fit Summary" },
];

export const BOPAAIAssistant = ({ opportunity, lanes, userId }: {
  opportunity: Opportunity; lanes: BrandLane[]; userId: string;
}) => {
  const { toast } = useToast();
  const [type, setType] = useState("outreach-email");
  const [laneId, setLaneId] = useState(opportunity.brand_lane_ids[0] ?? "");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setContent("");
    const lane = lanes.find((l) => l.id === laneId);
    const { data, error } = await supabase.functions.invoke("bopa-ai", {
      body: { type, opportunity, brandLane: lane, offers: [] },
    });
    if (error || data?.error) {
      toast({ title: "AI error", description: error?.message ?? data?.error, variant: "destructive" });
    } else {
      setContent(data.content ?? "");
      const typeLabel = TYPES.find((t) => t.value === type)?.label ?? type;
      await logActivity({
        opportunityId: opportunity.id, userId, type: "ai_generated",
        summary: `Generated ${typeLabel}${lane ? ` for ${lane.name}` : ""}`,
        metadata: { draft_type: type, brand_lane_id: laneId || null, length: (data?.content ?? "").length },
      });
    }
    setLoading(false);
  };

  const saveDraft = async () => {
    if (!content) return;
    await supabase.from("bopa_outreach_drafts").insert({
      user_id: userId, opportunity_id: opportunity.id, draft_type: type, content, brand_lane_id: laneId || null,
    });
    const typeLabel = TYPES.find((t) => t.value === type)?.label ?? type;
    await logActivity({
      opportunityId: opportunity.id, userId, type: "draft_saved",
      summary: `Saved ${typeLabel} draft`,
      metadata: { draft_type: type, brand_lane_id: laneId || null },
    });
    toast({ title: "Draft saved" });
  };

  const sendVia = async (channel: "email" | "sms") => {
    if (!content) return;
    const fallbackSubject = buildSubject(type, opportunity.name);
    const { subject, body } = splitSubjectAndBody(content, fallbackSubject);
    const typeLabel = TYPES.find((t) => t.value === type)?.label ?? type;

    if (channel === "email") {
      if (!opportunity.contact_email) {
        toast({ title: "No email on file", description: "Add a contact email to send directly.", variant: "destructive" });
        return;
      }
      openInNewTab(buildMailtoUrl(opportunity.contact_email, subject, body));
    } else {
      if (!opportunity.contact_phone) {
        toast({ title: "No phone on file", description: "Add a contact phone to send via SMS.", variant: "destructive" });
        return;
      }
      openInNewTab(buildSmsUrl(opportunity.contact_phone, body));
    }

    // Auto-save the draft so it's logged in Saved Drafts as well.
    await supabase.from("bopa_outreach_drafts").insert({
      user_id: userId, opportunity_id: opportunity.id, draft_type: type, content, brand_lane_id: laneId || null,
    });
    await logActivity({
      opportunityId: opportunity.id, userId, type: "pitch_sent",
      summary: `Sent ${typeLabel} via ${channel === "email" ? "email" : "SMS"}`,
      metadata: { draft_type: type, channel, brand_lane_id: laneId || null },
    });
    toast({ title: channel === "email" ? "Opening email client..." : "Opening SMS app..." });
  };

  return (
    <div className="bg-card/30 border border-border/40 rounded-lg p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-primary" />
        <h3 className="font-heading text-lg">AI Assistant</h3>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>{TYPES.map((t) => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={laneId} onValueChange={setLaneId}>
          <SelectTrigger><SelectValue placeholder="Brand lane" /></SelectTrigger>
          <SelectContent>{lanes.map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <Button onClick={generate} disabled={loading} className="w-full">
        {loading ? "Generating..." : "Generate"}
      </Button>
      {content && (
        <>
          <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={10} className="font-mono text-xs" />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => sendVia("email")} disabled={!opportunity.contact_email} title={opportunity.contact_email ? `Email ${opportunity.contact_email}` : "No contact email on file"}>
              <Mail className="w-3.5 h-3.5 mr-1" /> Send email
            </Button>
            <Button size="sm" variant="secondary" onClick={() => sendVia("sms")} disabled={!opportunity.contact_phone} title={opportunity.contact_phone ? `SMS ${opportunity.contact_phone}` : "No contact phone on file"}>
              <MessageSquare className="w-3.5 h-3.5 mr-1" /> Send SMS
            </Button>
            <Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(content); toast({ title: "Copied" }); }}><Copy className="w-3.5 h-3.5 mr-1" /> Copy</Button>
            <Button size="sm" variant="outline" onClick={saveDraft}><Save className="w-3.5 h-3.5 mr-1" /> Save draft</Button>
          </div>
          {!opportunity.contact_email && !opportunity.contact_phone && (
            <p className="text-[11px] text-muted-foreground">Add a contact email or phone to enable one-click send.</p>
          )}
        </>
      )}
    </div>
  );
};
// Unused import shim to keep Send icon available if referenced elsewhere
void Send;
