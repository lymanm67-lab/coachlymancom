
CREATE TABLE public.landing_conversions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  page_slug TEXT NOT NULL,
  destination_url TEXT NOT NULL,
  event_type TEXT NOT NULL DEFAULT 'landing_cta_click',
  referrer TEXT,
  user_agent TEXT,
  session_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_landing_conversions_slug ON public.landing_conversions(page_slug);
CREATE INDEX idx_landing_conversions_created ON public.landing_conversions(created_at DESC);

GRANT INSERT ON public.landing_conversions TO anon, authenticated;
GRANT SELECT ON public.landing_conversions TO authenticated;
GRANT ALL ON public.landing_conversions TO service_role;

ALTER TABLE public.landing_conversions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can log a conversion"
  ON public.landing_conversions FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view conversions"
  ON public.landing_conversions FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
