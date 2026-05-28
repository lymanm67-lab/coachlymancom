
-- Approval level enum
CREATE TYPE public.ai_approval_level AS ENUM ('green','yellow','red','black');

-- 1. ai_agents
CREATE TABLE public.ai_agents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  agent_name TEXT NOT NULL,
  tool_name TEXT NOT NULL,
  role TEXT NOT NULL,
  best_tasks TEXT[] NOT NULL DEFAULT '{}',
  avoid_tasks TEXT[] NOT NULL DEFAULT '{}',
  default_prompt TEXT NOT NULL DEFAULT '',
  approval_notes TEXT NOT NULL DEFAULT '',
  workspace_tags TEXT[] NOT NULL DEFAULT '{}',
  icon TEXT NOT NULL DEFAULT 'Bot',
  accent_color TEXT NOT NULL DEFAULT 'gold',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_agents TO authenticated;
GRANT ALL ON public.ai_agents TO service_role;
ALTER TABLE public.ai_agents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_agents" ON public.ai_agents FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 2. ai_workspaces
CREATE TABLE public.ai_workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  purpose TEXT NOT NULL,
  recommended_workflow JSONB NOT NULL DEFAULT '[]'::jsonb,
  warning_text TEXT,
  accent_color TEXT NOT NULL DEFAULT 'gold',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_workspaces TO authenticated;
GRANT ALL ON public.ai_workspaces TO service_role;
ALTER TABLE public.ai_workspaces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_workspaces" ON public.ai_workspaces FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 3. ai_tasks
CREATE TABLE public.ai_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  workspace TEXT,
  recommended_agent TEXT,
  secondary_agent TEXT,
  approval_level public.ai_approval_level NOT NULL DEFAULT 'green',
  status TEXT NOT NULL DEFAULT 'todo',
  due_date DATE,
  notes TEXT,
  final_review_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_tasks TO authenticated;
GRANT ALL ON public.ai_tasks TO service_role;
ALTER TABLE public.ai_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_tasks" ON public.ai_tasks FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 4. ai_workflows
CREATE TABLE public.ai_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  name TEXT NOT NULL,
  workspace TEXT,
  description TEXT,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_agents TEXT[] NOT NULL DEFAULT '{}',
  approval_points TEXT[] NOT NULL DEFAULT '{}',
  output_assets TEXT[] NOT NULL DEFAULT '{}',
  is_template BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_workflows TO authenticated;
GRANT ALL ON public.ai_workflows TO service_role;
ALTER TABLE public.ai_workflows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_workflows" ON public.ai_workflows FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 5. ai_prompts
CREATE TABLE public.ai_prompts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  tool TEXT NOT NULL,
  workspace TEXT,
  approval_level public.ai_approval_level NOT NULL DEFAULT 'green',
  prompt_text TEXT NOT NULL,
  output_format TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_prompts TO authenticated;
GRANT ALL ON public.ai_prompts TO service_role;
ALTER TABLE public.ai_prompts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_prompts" ON public.ai_prompts FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- 6. ai_review_checklists
CREATE TABLE public.ai_review_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  asset_name TEXT NOT NULL,
  workspace TEXT,
  approval_level public.ai_approval_level NOT NULL DEFAULT 'green',
  checklist_items JSONB NOT NULL DEFAULT '[]'::jsonb,
  reviewed_by TEXT,
  review_date TIMESTAMPTZ,
  final_status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_review_checklists TO authenticated;
GRANT ALL ON public.ai_review_checklists TO service_role;
ALTER TABLE public.ai_review_checklists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage ai_review_checklists" ON public.ai_review_checklists FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Touch updated_at triggers
CREATE TRIGGER trg_ai_agents_updated BEFORE UPDATE ON public.ai_agents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ai_workspaces_updated BEFORE UPDATE ON public.ai_workspaces
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ai_tasks_updated BEFORE UPDATE ON public.ai_tasks
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ai_workflows_updated BEFORE UPDATE ON public.ai_workflows
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ai_prompts_updated BEFORE UPDATE ON public.ai_prompts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER trg_ai_review_checklists_updated BEFORE UPDATE ON public.ai_review_checklists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
