
-- quick_send_videos table
CREATE TABLE public.quick_send_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  owner_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled video',
  video_url TEXT,
  gif_preview_url TEXT,
  thumbnail_url TEXT,
  duration_sec INTEGER DEFAULT 0,
  cta_label TEXT NOT NULL DEFAULT 'Book a Clarity Call',
  cta_url TEXT NOT NULL DEFAULT '/book',
  recipient_hint TEXT,
  view_count INTEGER NOT NULL DEFAULT 0,
  unique_view_count INTEGER NOT NULL DEFAULT 0,
  is_archived BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_qsv_owner ON public.quick_send_videos(owner_id, created_at DESC);
CREATE INDEX idx_qsv_slug ON public.quick_send_videos(slug);

ALTER TABLE public.quick_send_videos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage own quick send videos"
ON public.quick_send_videos FOR ALL
USING (auth.uid() = owner_id)
WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Public can view quick send videos by slug"
ON public.quick_send_videos FOR SELECT
TO anon, authenticated
USING (is_archived = false);

CREATE TRIGGER trg_qsv_updated_at
BEFORE UPDATE ON public.quick_send_videos
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('quick-send', 'quick-send', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read quick-send files"
ON storage.objects FOR SELECT
USING (bucket_id = 'quick-send');

CREATE POLICY "Owners upload to own quick-send folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'quick-send'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Owners update own quick-send files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'quick-send'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Owners delete own quick-send files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'quick-send'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
