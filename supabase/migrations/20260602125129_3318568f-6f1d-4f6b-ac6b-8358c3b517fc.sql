CREATE TABLE public.app_dev_pool_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount_usd numeric NOT NULL DEFAULT 0,
  credits_used numeric NOT NULL DEFAULT 0,
  note text,
  posted boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_dev_pool_outbox TO authenticated;
GRANT ALL ON public.app_dev_pool_outbox TO service_role;

ALTER TABLE public.app_dev_pool_outbox ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own rows" ON public.app_dev_pool_outbox FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE INDEX idx_app_dev_pool_outbox_user_created ON public.app_dev_pool_outbox(user_id, created_at DESC);