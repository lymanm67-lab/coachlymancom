
-- A/B Tests
CREATE TABLE public.ab_tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  page_path text NOT NULL,
  element text NOT NULL DEFAULT 'headline',
  variant_a text NOT NULL,
  variant_b text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  winner text,
  created_at timestamptz NOT NULL DEFAULT now(),
  ended_at timestamptz
);

-- A/B Test impressions & conversions
CREATE TABLE public.ab_test_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  test_id uuid REFERENCES public.ab_tests(id) ON DELETE CASCADE NOT NULL,
  variant text NOT NULL,
  event_type text NOT NULL DEFAULT 'impression',
  visitor_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- SEO landing pages
CREATE TABLE public.seo_landing_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  meta_description text,
  h1 text NOT NULL,
  hero_body text,
  cta_text text NOT NULL DEFAULT 'Get Started',
  cta_url text NOT NULL DEFAULT '/compliance-scorecard',
  pillar text NOT NULL DEFAULT 'compliance',
  target_keyword text,
  content_html text,
  faqs jsonb DEFAULT '[]'::jsonb,
  is_published boolean NOT NULL DEFAULT false,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ab_test_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_landing_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage ab_tests" ON public.ab_tests
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone inserts ab_test_events" ON public.ab_test_events
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins read ab_test_events" ON public.ab_test_events
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage seo_landing_pages" ON public.seo_landing_pages
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Anyone reads published seo_landing_pages" ON public.seo_landing_pages
  FOR SELECT TO anon, authenticated USING (is_published = true);

CREATE INDEX idx_ab_test_events_test ON public.ab_test_events(test_id, variant);
CREATE INDEX idx_seo_landing_pages_slug ON public.seo_landing_pages(slug);
