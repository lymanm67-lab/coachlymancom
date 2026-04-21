CREATE TABLE public.bopa_activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  opportunity_id UUID NOT NULL REFERENCES public.bopa_opportunities(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  actor_id UUID,
  activity_type TEXT NOT NULL,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_bopa_activity_opp ON public.bopa_activity_log(opportunity_id, created_at DESC);
CREATE INDEX idx_bopa_activity_user ON public.bopa_activity_log(user_id);

ALTER TABLE public.bopa_activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own activity"
  ON public.bopa_activity_log FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own activity"
  ON public.bopa_activity_log FOR INSERT
  WITH CHECK (auth.uid() = user_id);