
DO $$ BEGIN
  CREATE TYPE public.event_brand AS ENUM ('coaching', 'consulting', 'faith');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TABLE public.event_types
  ADD COLUMN IF NOT EXISTS brand public.event_brand NOT NULL DEFAULT 'coaching';

CREATE INDEX IF NOT EXISTS idx_event_types_brand ON public.event_types(brand);
