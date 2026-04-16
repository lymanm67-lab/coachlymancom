-- Add CRM fields to clients table
ALTER TABLE public.clients
  ADD COLUMN IF NOT EXISTS pipeline_stage text NOT NULL DEFAULT 'lead',
  ADD COLUMN IF NOT EXISTS last_contact_at timestamptz,
  ADD COLUMN IF NOT EXISTS next_followup_at timestamptz,
  ADD COLUMN IF NOT EXISTS lead_source text,
  ADD COLUMN IF NOT EXISTS lifetime_revenue_cents integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS onboarding_status text DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';

-- Create client activities table
CREATE TABLE public.client_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL REFERENCES public.clients(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  activity_type text NOT NULL DEFAULT 'note',
  summary text NOT NULL,
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.client_activities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view activities"
  ON public.client_activities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create activities"
  ON public.client_activities FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own activities"
  ON public.client_activities FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_client_activities_client ON public.client_activities(client_id);
CREATE INDEX idx_clients_pipeline ON public.clients(pipeline_stage);
CREATE INDEX idx_clients_next_followup ON public.clients(next_followup_at);