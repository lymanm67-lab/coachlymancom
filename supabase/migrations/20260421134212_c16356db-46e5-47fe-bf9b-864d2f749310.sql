ALTER TABLE public.bopa_opportunities
  ADD COLUMN IF NOT EXISTS synced_client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS synced_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS auto_sync_on_convert BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_bopa_opps_synced_client ON public.bopa_opportunities(synced_client_id);