
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS audience_segment text DEFAULT NULL;
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS tags text[] DEFAULT '{}';
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS source_page text DEFAULT NULL;
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS utm_source text DEFAULT NULL;
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS utm_medium text DEFAULT NULL;
ALTER TABLE public.funnel_leads ADD COLUMN IF NOT EXISTS utm_campaign text DEFAULT NULL;
