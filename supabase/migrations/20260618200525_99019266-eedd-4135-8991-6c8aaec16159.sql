ALTER TABLE public.podcast_settings ADD COLUMN default_riverside_studio_url text;
GRANT SELECT ON public.podcast_settings TO anon;
GRANT SELECT, INSERT, UPDATE ON public.podcast_settings TO authenticated;
GRANT ALL ON public.podcast_settings TO service_role;