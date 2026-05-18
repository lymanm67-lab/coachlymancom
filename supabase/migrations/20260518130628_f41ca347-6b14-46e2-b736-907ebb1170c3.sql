
-- seo_faqs
CREATE TABLE public.seo_faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_path text NOT NULL,
  lane text,
  question text NOT NULL,
  answer text NOT NULL,
  position integer NOT NULL DEFAULT 0,
  published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_seo_faqs_page ON public.seo_faqs(page_path);
ALTER TABLE public.seo_faqs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "faqs public read published" ON public.seo_faqs FOR SELECT USING (published = true);
CREATE POLICY "faqs admin all" ON public.seo_faqs FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_seo_faqs_updated BEFORE UPDATE ON public.seo_faqs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- seo_internal_links
CREATE TABLE public.seo_internal_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_path text NOT NULL,
  target_path text NOT NULL,
  anchor_text text NOT NULL,
  lane text,
  reason text,
  status text NOT NULL DEFAULT 'suggested',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.seo_internal_links ENABLE ROW LEVEL SECURITY;
CREATE POLICY "links admin all" ON public.seo_internal_links FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_seo_links_updated BEFORE UPDATE ON public.seo_internal_links FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- seo_ctas
CREATE TABLE public.seo_ctas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  lane text,
  funnel_stage text,
  headline text NOT NULL,
  body text,
  button_label text NOT NULL,
  button_href text NOT NULL,
  variant text NOT NULL DEFAULT 'primary',
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.seo_ctas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ctas public read active" ON public.seo_ctas FOR SELECT USING (active = true);
CREATE POLICY "ctas admin all" ON public.seo_ctas FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_seo_ctas_updated BEFORE UPDATE ON public.seo_ctas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- seo_content_ideas
CREATE TABLE public.seo_content_ideas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  format text NOT NULL DEFAULT 'blog',
  lane text,
  target_keyword text,
  intent text,
  priority integer NOT NULL DEFAULT 3,
  status text NOT NULL DEFAULT 'idea',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.seo_content_ideas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ideas admin all" ON public.seo_content_ideas FOR ALL USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_seo_ideas_updated BEFORE UPDATE ON public.seo_content_ideas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
