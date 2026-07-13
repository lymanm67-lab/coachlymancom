
CREATE TABLE IF NOT EXISTS public.scheduler_heartbeat (
  name text PRIMARY KEY,
  last_run_at timestamptz NOT NULL DEFAULT now(),
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.scheduler_heartbeat TO authenticated;
GRANT ALL ON public.scheduler_heartbeat TO service_role;

ALTER TABLE public.scheduler_heartbeat ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view heartbeat"
ON public.scheduler_heartbeat FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
