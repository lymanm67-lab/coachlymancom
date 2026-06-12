
-- Episodes
CREATE TABLE public.iwill_episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  episode_number INTEGER,
  title TEXT NOT NULL,
  description TEXT,
  guest_name TEXT,
  guest_bio TEXT,
  guest_headshot_url TEXT,
  guest_company TEXT,
  guest_social_links JSONB DEFAULT '{}'::jsonb,
  recorded_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'draft', -- draft | scheduled | published
  audio_url TEXT,
  video_url TEXT,
  duration_seconds INTEGER,
  show_notes_md TEXT,
  transcript TEXT,
  chapters JSONB DEFAULT '[]'::jsonb,
  spotify_embed_url TEXT,
  apple_embed_url TEXT,
  youtube_embed_url TEXT,
  cover_image_url TEXT,
  seo_title TEXT,
  seo_description TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.iwill_episodes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.iwill_episodes TO authenticated;
GRANT ALL ON public.iwill_episodes TO service_role;
ALTER TABLE public.iwill_episodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published episodes"
ON public.iwill_episodes FOR SELECT
USING (status = 'published' OR public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins manage episodes"
ON public.iwill_episodes FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER iwill_episodes_updated_at
BEFORE UPDATE ON public.iwill_episodes
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX iwill_episodes_status_pub_idx ON public.iwill_episodes (status, published_at DESC);

-- Guest Applications
CREATE TABLE public.iwill_guest_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  website TEXT,
  topic_pitch TEXT NOT NULL,
  bio TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  preferred_dates JSONB DEFAULT '[]'::jsonb,
  why_you TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | scheduled | recorded | declined
  riverside_studio_url TEXT,
  scheduled_at TIMESTAMPTZ,
  internal_notes TEXT,
  linked_episode_id UUID REFERENCES public.iwill_episodes(id) ON DELETE SET NULL,
  source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.iwill_guest_applications TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.iwill_guest_applications TO authenticated;
GRANT ALL ON public.iwill_guest_applications TO service_role;
ALTER TABLE public.iwill_guest_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit an application"
ON public.iwill_guest_applications FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(trim(name)) > 0
  AND length(trim(email)) > 0
  AND length(trim(topic_pitch)) > 0
  AND length(name) <= 200
  AND length(email) <= 320
  AND length(topic_pitch) <= 5000
);

CREATE POLICY "Admins manage applications"
ON public.iwill_guest_applications FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER iwill_apps_updated_at
BEFORE UPDATE ON public.iwill_guest_applications
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX iwill_apps_status_idx ON public.iwill_guest_applications (status, created_at DESC);
