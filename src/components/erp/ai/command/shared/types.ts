export type ApprovalLevel = "green" | "yellow" | "red" | "black";

export interface WorkspaceRow {
  id: string;
  slug: string;
  name: string;
  purpose: string;
  recommended_workflow: { tool: string; usage: string }[];
  warning_text: string | null;
  accent_color: string;
  sort_order: number;
}

export interface WorkflowRow {
  id: string;
  name: string;
  workspace: string | null;
  description: string | null;
  steps: { step: string; agent: string; output: string }[];
  recommended_agents: string[];
  approval_points: string[];
  output_assets: string[];
  is_template: boolean;
}

export interface PromptRow {
  id: string;
  title: string;
  tool: string;
  workspace: string | null;
  approval_level: ApprovalLevel;
  prompt_text: string;
  output_format: string | null;
  notes: string | null;
}

export interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  workspace: string | null;
  recommended_agent: string | null;
  secondary_agent: string | null;
  approval_level: ApprovalLevel;
  status: string;
  final_review_completed: boolean;
  created_at: string;
}
