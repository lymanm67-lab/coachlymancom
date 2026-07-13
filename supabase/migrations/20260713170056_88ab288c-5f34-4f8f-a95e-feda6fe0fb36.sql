
-- Retry queue columns on broadcast_sends
ALTER TABLE public.broadcast_sends
  ADD COLUMN IF NOT EXISTS attempt_count integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS next_retry_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_broadcast_sends_retry
  ON public.broadcast_sends (status, next_retry_at)
  WHERE status = 'failed';

-- Preflight alerts log
CREATE TABLE IF NOT EXISTS public.broadcast_preflight_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES public.broadcast_campaigns(id) ON DELETE CASCADE,
  severity text NOT NULL,
  issue text NOT NULL,
  detail jsonb DEFAULT '{}'::jsonb,
  resolved boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.broadcast_preflight_alerts TO authenticated;
GRANT ALL ON public.broadcast_preflight_alerts TO service_role;

ALTER TABLE public.broadcast_preflight_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view preflight alerts"
  ON public.broadcast_preflight_alerts FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update preflight alerts"
  ON public.broadcast_preflight_alerts FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
