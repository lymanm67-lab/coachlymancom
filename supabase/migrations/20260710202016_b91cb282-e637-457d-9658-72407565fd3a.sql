CREATE TABLE IF NOT EXISTS public.notification_dedupe (
  kind text NOT NULL,
  resource_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kind, resource_id)
);
GRANT ALL ON public.notification_dedupe TO service_role;
ALTER TABLE public.notification_dedupe ENABLE ROW LEVEL SECURITY;