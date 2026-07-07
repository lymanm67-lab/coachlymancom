ALTER TABLE public.broadcast_campaigns ADD COLUMN IF NOT EXISTS brand text;
CREATE INDEX IF NOT EXISTS idx_broadcast_campaigns_brand ON public.broadcast_campaigns(brand);