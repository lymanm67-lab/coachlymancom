-- Table to track each Creatify generation handoff
CREATE TABLE public.creatify_handoffs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('avatar','product','ad_clone')),
  title TEXT NOT NULL DEFAULT 'Untitled video',
  script TEXT NOT NULL DEFAULT '',
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  reference_url TEXT,
  output_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','completed')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.creatify_handoffs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own handoffs"
  ON public.creatify_handoffs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users insert own handoffs"
  ON public.creatify_handoffs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users update own handoffs"
  ON public.creatify_handoffs FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users delete own handoffs"
  ON public.creatify_handoffs FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

CREATE TRIGGER trg_creatify_handoffs_updated
  BEFORE UPDATE ON public.creatify_handoffs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_creatify_handoffs_user_created ON public.creatify_handoffs(user_id, created_at DESC);

-- Public storage bucket for product / reference images
INSERT INTO storage.buckets (id, name, public)
VALUES ('creatify-assets','creatify-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Creatify assets are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'creatify-assets');

CREATE POLICY "Authenticated users upload to their folder"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'creatify-assets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Authenticated users update their files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'creatify-assets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Authenticated users delete their files"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'creatify-assets'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );