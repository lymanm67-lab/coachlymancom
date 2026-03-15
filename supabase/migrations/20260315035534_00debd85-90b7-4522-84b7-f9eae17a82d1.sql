
CREATE TABLE public.automation_workflows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  is_active boolean DEFAULT false,
  trigger_type text NOT NULL DEFAULT 'manual',
  trigger_config jsonb DEFAULT '{}'::jsonb,
  nodes jsonb DEFAULT '[]'::jsonb,
  edges jsonb DEFAULT '[]'::jsonb,
  stats jsonb DEFAULT '{"enrolled": 0, "completed": 0, "active": 0}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.automation_workflows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage workflows" ON public.automation_workflows
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.automation_workflow_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workflow_id uuid REFERENCES public.automation_workflows(id) ON DELETE CASCADE NOT NULL,
  contact_id uuid REFERENCES public.broadcast_contacts(id) ON DELETE CASCADE NOT NULL,
  current_node_id text,
  status text DEFAULT 'active',
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  next_action_at timestamptz,
  history jsonb DEFAULT '[]'::jsonb
);

ALTER TABLE public.automation_workflow_runs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage workflow runs" ON public.automation_workflow_runs
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

ALTER TABLE public.broadcast_campaigns
  ADD COLUMN IF NOT EXISTS channels text[] DEFAULT ARRAY['email'],
  ADD COLUMN IF NOT EXISTS sms_body text;

ALTER TABLE public.broadcast_sends
  ADD COLUMN IF NOT EXISTS channel text DEFAULT 'email',
  ADD COLUMN IF NOT EXISTS sms_sid text;

ALTER TABLE public.email_clicks
  ADD COLUMN IF NOT EXISTS link_text text,
  ADD COLUMN IF NOT EXISTS link_position integer;
