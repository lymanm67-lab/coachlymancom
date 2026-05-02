-- Flipbooks table
CREATE TABLE public.flipbooks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  source_pdf_url TEXT,
  page_image_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  page_count INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  published BOOLEAN NOT NULL DEFAULT false,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.flipbooks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published flipbooks"
ON public.flipbooks FOR SELECT
USING (published = true OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert flipbooks"
ON public.flipbooks FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update flipbooks"
ON public.flipbooks FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete flipbooks"
ON public.flipbooks FOR DELETE
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_flipbooks_updated_at
BEFORE UPDATE ON public.flipbooks
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_flipbooks_slug ON public.flipbooks(slug);
CREATE INDEX idx_flipbooks_published ON public.flipbooks(published) WHERE published = true;

-- Flipbook view analytics
CREATE TABLE public.flipbook_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  flipbook_id UUID NOT NULL REFERENCES public.flipbooks(id) ON DELETE CASCADE,
  pages_viewed INTEGER NOT NULL DEFAULT 1,
  max_page INTEGER NOT NULL DEFAULT 1,
  user_agent TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.flipbook_views ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can record a view"
ON public.flipbook_views FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can read view analytics"
ON public.flipbook_views FOR SELECT
USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_flipbook_views_flipbook ON public.flipbook_views(flipbook_id, created_at DESC);

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('flipbooks', 'flipbooks', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Flipbook files are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'flipbooks');

CREATE POLICY "Admins can upload flipbook files"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'flipbooks' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update flipbook files"
ON storage.objects FOR UPDATE
USING (bucket_id = 'flipbooks' AND public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete flipbook files"
ON storage.objects FOR DELETE
USING (bucket_id = 'flipbooks' AND public.has_role(auth.uid(), 'admin'::app_role));