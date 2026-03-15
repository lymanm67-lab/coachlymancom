import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SectionProps } from "./SectionProps";
import { CheckCircle, Circle, Clock, Shield, Users, Zap, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const CHECKPOINTS = [
  { key: "strategy_approved", label: "Strategy Approved", emoji: "🎯", desc: "Campaign objectives, platform, and timeline confirmed" },
  { key: "copy_approved", label: "Copy Approved", emoji: "💬", desc: "Ad copy, headlines, and CTA language reviewed" },
  { key: "creative_approved", label: "Creative Approved", emoji: "🎨", desc: "Images, videos, and design assets finalized" },
  { key: "funnel_approved", label: "Funnel Approved", emoji: "🔗", desc: "Landing page, thank you page, and automations verified" },
  { key: "tracking_approved", label: "Tracking Approved", emoji: "📊", desc: "Pixels, UTMs, and conversion events configured" },
  { key: "ready_to_launch", label: "Ready to Launch", emoji: "🚀", desc: "Final review — all systems go" },
] as const;

const TEAM_ROLES = [
  { value: "founder", label: "Founder", icon: "👤" },
  { value: "admin_assistant", label: "Admin Assistant", icon: "📋" },
  { value: "marketing_support", label: "Marketing Support", icon: "📣" },
  { value: "designer", label: "Designer", icon: "🎨" },
  { value: "contractor", label: "Contractor", icon: "🔧" },
  { value: "reviewer", label: "Reviewer", icon: "👁️" },
] as const;

type CheckpointStatus = "pending" | "approved" | "needs_revision";

interface ApprovalState {
  [key: string]: {
    status: CheckpointStatus;
    approvedBy: string;
    notes: string;
    approvedAt: string;
  };
}

export function ApprovalWorkflowSection({ draft }: SectionProps) {
  const [soloMode, setSoloMode] = useState(true);
  const [assignedRole, setAssignedRole] = useState("founder");
  const [approvals, setApprovals] = useState<ApprovalState>(() => {
    const stored = localStorage.getItem(`approvals-${draft.id}`);
    if (stored) return JSON.parse(stored);
    const init: ApprovalState = {};
    CHECKPOINTS.forEach(c => {
      init[c.key] = { status: "pending", approvedBy: "", notes: "", approvedAt: "" };
    });
    return init;
  });

  const saveApprovals = (updated: ApprovalState) => {
    setApprovals(updated);
    localStorage.setItem(`approvals-${draft.id}`, JSON.stringify(updated));
  };

  const toggleCheckpoint = (key: string) => {
    const current = approvals[key];
    const nextStatus: CheckpointStatus = current.status === "approved" ? "pending" : "approved";
    const updated = {
      ...approvals,
      [key]: {
        ...current,
        status: nextStatus,
        approvedBy: nextStatus === "approved" ? assignedRole : "",
        approvedAt: nextStatus === "approved" ? new Date().toISOString() : "",
      },
    };
    saveApprovals(updated);
    if (nextStatus === "approved") {
      toast.success(`${CHECKPOINTS.find(c => c.key === key)?.label} ✓`);
    }
  };

  const markNeedsRevision = (key: string, notes: string) => {
    const updated = {
      ...approvals,
      [key]: { ...approvals[key], status: "needs_revision" as CheckpointStatus, notes },
    };
    saveApprovals(updated);
    toast.info("Marked for revision");
  };

  const approveAll = () => {
    const updated = { ...approvals };
    CHECKPOINTS.forEach(c => {
      updated[c.key] = {
        status: "approved",
        approvedBy: "founder",
        notes: "",
        approvedAt: new Date().toISOString(),
      };
    });
    saveApprovals(updated);
    toast.success("All checkpoints approved! 🚀");
  };

  const approvedCount = Object.values(approvals).filter(a => a.status === "approved").length;
  const revisionCount = Object.values(approvals).filter(a => a.status === "needs_revision").length;
  const totalCheckpoints = CHECKPOINTS.length;
  const allApproved = approvedCount === totalCheckpoints;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Shield className="w-5 h-5 text-primary" /> Approval Workflow
          </CardTitle>
          <CardDescription>
            Track sign-offs across every stage before launch. Solo founders can approve all at once.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode toggle */}
          <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Switch checked={soloMode} onCheckedChange={setSoloMode} id="solo-mode" />
                <Label htmlFor="solo-mode" className="text-sm font-medium cursor-pointer">
                  {soloMode ? "Solo Entrepreneur" : "Team Mode"}
                </Label>
              </div>
              <Badge variant="outline" className="text-[10px]">
                {soloMode ? <Zap className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
                {soloMode ? "Quick Approve" : "Role-Based"}
              </Badge>
            </div>
            {soloMode && (
              <Button size="sm" variant="default" onClick={approveAll} disabled={allApproved} className="text-xs">
                <CheckCircle className="w-3 h-3 mr-1" /> Approve All
              </Button>
            )}
          </div>

          {/* Role selector (team mode) */}
          {!soloMode && (
            <div className="flex items-center gap-3">
              <Label className="text-xs font-medium shrink-0">Approving as:</Label>
              <Select value={assignedRole} onValueChange={setAssignedRole}>
                <SelectTrigger className="w-48 h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TEAM_ROLES.map(r => (
                    <SelectItem key={r.value} value={r.value} className="text-xs">
                      {r.icon} {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Progress bar */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium">
                {approvedCount}/{totalCheckpoints} approved
                {revisionCount > 0 && <span className="text-amber-500 ml-1">· {revisionCount} needs revision</span>}
              </span>
            </div>
            <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${allApproved ? "bg-green-500" : "bg-primary"}`}
                style={{ width: `${(approvedCount / totalCheckpoints) * 100}%` }}
              />
            </div>
          </div>

          {/* Checkpoints */}
          <div className="space-y-2">
            {CHECKPOINTS.map((cp) => {
              const state = approvals[cp.key];
              return (
                <CheckpointRow
                  key={cp.key}
                  checkpoint={cp}
                  state={state}
                  onToggle={() => toggleCheckpoint(cp.key)}
                  onRevision={(notes) => markNeedsRevision(cp.key, notes)}
                  soloMode={soloMode}
                />
              );
            })}
          </div>

          {allApproved && (
            <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <p className="font-semibold text-sm text-green-700">All Checkpoints Approved!</p>
              <p className="text-xs text-muted-foreground mt-1">Your campaign is ready to launch. Proceed to the Launch section.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function CheckpointRow({
  checkpoint,
  state,
  onToggle,
  onRevision,
  soloMode,
}: {
  checkpoint: (typeof CHECKPOINTS)[number];
  state: { status: CheckpointStatus; approvedBy: string; notes: string; approvedAt: string };
  onToggle: () => void;
  onRevision: (notes: string) => void;
  soloMode: boolean;
}) {
  const [showNotes, setShowNotes] = useState(false);
  const [noteText, setNoteText] = useState(state.notes);

  return (
    <div
      className={`p-3 rounded-lg border transition-colors ${
        state.status === "approved"
          ? "border-green-500/30 bg-green-500/5"
          : state.status === "needs_revision"
          ? "border-amber-500/30 bg-amber-500/5"
          : "border-border bg-background"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={onToggle} className="shrink-0">
            {state.status === "approved" ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : state.status === "needs_revision" ? (
              <AlertTriangle className="w-5 h-5 text-amber-500" />
            ) : (
              <Circle className="w-5 h-5 text-muted-foreground" />
            )}
          </button>
          <div>
            <p className="text-sm font-medium">{checkpoint.emoji} {checkpoint.label}</p>
            <p className="text-[11px] text-muted-foreground">{checkpoint.desc}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {state.status === "approved" && state.approvedBy && (
            <Badge variant="secondary" className="text-[9px]">
              {TEAM_ROLES.find(r => r.value === state.approvedBy)?.icon} {state.approvedBy}
            </Badge>
          )}
          {state.status === "approved" && state.approvedAt && (
            <span className="text-[10px] text-muted-foreground">
              {new Date(state.approvedAt).toLocaleDateString()}
            </span>
          )}
          {!soloMode && state.status !== "approved" && (
            <Button
              variant="ghost"
              size="sm"
              className="text-[10px] h-6 text-amber-600"
              onClick={() => setShowNotes(!showNotes)}
            >
              Flag
            </Button>
          )}
        </div>
      </div>
      {showNotes && (
        <div className="mt-2 flex gap-2">
          <Textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="What needs to be revised?"
            className="text-xs min-h-[50px]"
          />
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 text-xs"
            onClick={() => { onRevision(noteText); setShowNotes(false); }}
          >
            Flag
          </Button>
        </div>
      )}
    </div>
  );
}
