ALTER TABLE public.ebn_submissions DROP CONSTRAINT ebn_submissions_kind_check;
ALTER TABLE public.ebn_submissions ADD CONSTRAINT ebn_submissions_kind_check CHECK (kind = ANY (ARRAY['photo','report','event','edit','news','spotlight','video']));
CREATE TABLE public.ebn_videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  video_path text,
  embed_url text,
  event_date date,
  published boolean NOT NULL DEFAULT true,
  submission_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ebn_videos TO anon, authenticated;
GRANT ALL ON public.ebn_videos TO service_role;
ALTER TABLE public.ebn_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published videos are public" ON public.ebn_videos FOR SELECT USING (published = true);
CREATE POLICY "EBN contributors upload submission videos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'ebn-videos' AND (storage.foldername(name))[1] = 'submissions' AND (storage.foldername(name))[2] = auth.uid()::text AND public.ebn_level_rank(auth.uid()) >= 2);