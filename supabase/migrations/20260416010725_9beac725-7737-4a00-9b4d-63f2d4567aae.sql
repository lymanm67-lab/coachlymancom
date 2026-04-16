
CREATE TABLE public.baby_podcast_episodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  topic TEXT,
  script TEXT,
  hook_text TEXT,
  audio_url TEXT,
  audio_track_id UUID REFERENCES public.audio_tracks(id),
  baby_image_url TEXT,
  hedra_generation_id TEXT,
  video_url TEXT,
  thumbnail_url TEXT,
  aspect_ratio TEXT DEFAULT '9:16',
  duration_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'draft',
  hedra_status TEXT,
  distribution_status JSONB DEFAULT '{"instagram": "pending", "youtube": "pending", "tiktok": "pending"}'::jsonb,
  published_platforms TEXT[] DEFAULT '{}',
  views_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.baby_podcast_episodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage baby podcast episodes"
ON public.baby_podcast_episodes
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_baby_podcast_episodes_updated_at
  BEFORE UPDATE ON public.baby_podcast_episodes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
