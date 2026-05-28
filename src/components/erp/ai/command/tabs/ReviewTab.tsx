import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ApprovalBadge, ApprovalLevel } from "../shared/ApprovalBadge";
import { toast } from "@/hooks/use-toast";

const CHECKLIST = [
  "Is the message clear?",
  "Is the audience obvious?",
  "Is the offer connected to the content?",
  "Is the CTA strong?",
  "Does it sound like Dr. Lyman Montgomery?",
  "Does it avoid unsupported claims?",
  "Does it avoid legal, tax, HR, HIPAA, Medicaid, or compliance overreach?",
  "Are current facts verified?",
  "Are sensitive statements reviewed?",
  "Is the formatting clean?",
  "Does the content move the audience toward action?",
  "Does the output avoid em dashes and en dashes?",
];

export function ReviewTab() {
  const [assetName, setAssetName] = useState("");
  const [workspace, setWorkspace] = useState("");
  const [level, setLevel] = useState<ApprovalLevel>("yellow");
  const [checked, setChecked] = useState<boolean[]>(Array(CHECKLIST.length).fill(false));
  const [saving, setSaving] = useState(false);

  const toggle = (i: number) => setChecked((arr) => arr.map((v, idx) => (idx === i ? !v : v)));
  const passCount = checked.filter(Boolean).length;
  const allPass = passCount === CHECKLIST.length;

  const save = async () => {
    if (!assetName.trim()) {
      toast({ title: "Asset name required", variant: "destructive" });
      return;
    }
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) {
      toast({ title: "Sign in required", variant: "destructive" });
      setSaving(false);
      return;
    }
    const items = CHECKLIST.map((q, i) => ({ question: q, passed: checked[i] }));
    const { error } = await supabase.from("ai_review_checklists").insert({
      user_id: u.user.id,
      asset_name: assetName,
      workspace: workspace || null,
      approval_level: level,
      checklist_items: items,
      reviewed_by: u.user.email || "Admin",
      review_date: new Date().toISOString(),
      final_status: allPass ? "approved" : "needs_revision",
    });
    setSaving(false);
    if (error) toast({ title: "Could not save", description: error.message, variant: "destructive" });
    else {
      toast({ title: "Review saved", description: allPass ? "Approved." : "Marked as needs revision." });
      setAssetName("");
      setChecked(Array(CHECKLIST.length).fill(false));
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <CardTitle className="text-base font-heading">Final Review Checklist</CardTitle>
            <div className="text-xs text-muted-foreground">{passCount} / {CHECKLIST.length} passed</div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Input placeholder="Asset name (e.g. FDL Webinar Script v3)" value={assetName} onChange={(e) => setAssetName(e.target.value)} />
            <Input placeholder="Workspace (optional)" value={workspace} onChange={(e) => setWorkspace(e.target.value)} />
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ApprovalLevel)}
              className="text-sm px-3 py-2 rounded-md border border-input bg-background"
            >
              <option value="green">Green</option>
              <option value="yellow">Yellow</option>
              <option value="red">Red</option>
              <option value="black">Black</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <ApprovalBadge level={level} />
            {allPass && <span className="text-xs text-emerald-300">Ready to approve.</span>}
          </div>

          <ul className="space-y-2">
            {CHECKLIST.map((q, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <Checkbox checked={checked[i]} onCheckedChange={() => toggle(i)} id={`q-${i}`} className="mt-0.5" />
                <label htmlFor={`q-${i}`} className="text-muted-foreground cursor-pointer">{q}</label>
              </li>
            ))}
          </ul>

          <Button onClick={save} disabled={saving}>Save review</Button>
        </CardContent>
      </Card>
    </div>
  );
}
