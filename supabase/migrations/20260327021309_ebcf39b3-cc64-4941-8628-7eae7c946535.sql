
-- Social Workflow tables
CREATE TABLE public.social_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  trigger_type TEXT NOT NULL DEFAULT 'dm_keyword',
  trigger_config JSONB DEFAULT '{}'::jsonb,
  nodes JSONB DEFAULT '[]'::jsonb,
  edges JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT false,
  stats JSONB DEFAULT '{"runs": 0, "conversions": 0}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.social_workflow_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID REFERENCES public.social_workflows(id) ON DELETE CASCADE NOT NULL,
  platform TEXT NOT NULL DEFAULT 'instagram',
  platform_user_id TEXT,
  name TEXT,
  email TEXT,
  phone TEXT,
  tags TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.social_workflow_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id UUID REFERENCES public.social_workflows(id) ON DELETE CASCADE NOT NULL,
  contact_id UUID REFERENCES public.social_workflow_contacts(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'running',
  current_node_id TEXT,
  history JSONB DEFAULT '[]'::jsonb,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  next_action_at TIMESTAMPTZ
);

-- RLS
ALTER TABLE public.social_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_workflow_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_workflow_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage social_workflows" ON public.social_workflows FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage social_workflow_contacts" ON public.social_workflow_contacts FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage social_workflow_runs" ON public.social_workflow_runs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
