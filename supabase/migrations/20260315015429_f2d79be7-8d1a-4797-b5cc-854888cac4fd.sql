
CREATE TABLE public.campaign_simulations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Campaign',
  platform TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT 'build',
  draft_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  score INTEGER DEFAULT 0,
  grade TEXT DEFAULT 'F',
  is_completed BOOLEAN NOT NULL DEFAULT false,
  scenario_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.campaign_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own simulations"
  ON public.campaign_simulations
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins read all simulations"
  ON public.campaign_simulations
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
