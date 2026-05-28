import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ApprovalBadge, ApprovalLevel } from "../shared/ApprovalBadge";

const LEVELS: { level: ApprovalLevel; rule: string; examples: string[] }[] = [
  {
    level: "green",
    rule: "AI can draft freely. Light review only.",
    examples: ["Social posts", "First-draft emails", "Blog outlines", "Slide outlines", "Content calendars", "Checklists", "YouTube title ideas", "Webinar structures", "Brainstorming"],
  },
  {
    level: "yellow",
    rule: "AI can draft, but Dr. Lyman must review carefully before publishing.",
    examples: ["Sales pages", "Proposals", "Webinar scripts", "Course lessons", "Sacred Greeks theological content", "Partner outreach", "Client-facing explanations", "Offer messaging"],
  },
  {
    level: "red",
    rule: "AI assists only. A qualified human must review and approve.",
    examples: ["Legal language", "DODD compliance interpretations", "HIPAA-related letters", "HR disciplinary language", "Tax guidance", "Medicaid planning", "Contracts", "Anything involving client records or PHI"],
  },
  {
    level: "black",
    rule: "Do not automate. Final decision requires licensed professional judgment.",
    examples: ["Final legal advice", "Final compliance determinations", "Final medical interpretations", "Final tax positions", "Final HR adverse action decisions", "Anything requiring licensed professional judgment"],
  },
];

export function ApprovalsTab() {
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Every AI-assisted asset gets an approval level. The badge tells you how much human oversight is required before the work moves forward.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {LEVELS.map(({ level, rule, examples }) => (
          <Card key={level} className="bg-card/60">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-heading capitalize">{level}</CardTitle>
                <ApprovalBadge level={level} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{rule}</p>
            </CardHeader>
            <CardContent>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground list-disc list-inside">
                {examples.map((e) => <li key={e}>{e}</li>)}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
