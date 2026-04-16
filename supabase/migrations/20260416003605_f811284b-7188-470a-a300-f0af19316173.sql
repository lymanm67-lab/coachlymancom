
CREATE TABLE public.video_reels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  audio_track_id UUID REFERENCES public.audio_tracks(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  platform TEXT NOT NULL DEFAULT 'all',
  aspect_ratio TEXT NOT NULL DEFAULT '9:16',
  duration_seconds INTEGER DEFAULT 30,
  visual_style TEXT DEFAULT 'hybrid',
  status TEXT NOT NULL DEFAULT 'pending',
  video_url TEXT,
  thumbnail_url TEXT,
  ai_prompt TEXT,
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.video_reels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage video reels"
  ON public.video_reels FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
