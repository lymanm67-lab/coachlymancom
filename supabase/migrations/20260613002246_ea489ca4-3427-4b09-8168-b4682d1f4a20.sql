
CREATE TABLE public.podcast_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  title TEXT NOT NULL DEFAULT 'From I Can''t to I Will Podcast',
  description TEXT NOT NULL DEFAULT 'Break the limits. Change your mindset. Create your future. Real conversations with founders, coaches, and leaders.',
  author TEXT NOT NULL DEFAULT 'Dr. Lyman A. Montgomery',
  owner_name TEXT NOT NULL DEFAULT 'Dr. Lyman A. Montgomery',
  owner_email TEXT NOT NULL DEFAULT 'hello@coachlyman.com',
  language TEXT NOT NULL DEFAULT 'en-us',
  copyright TEXT NOT NULL DEFAULT 'Copyright Focused Driven Coaching',
  category TEXT NOT NULL DEFAULT 'Business',
  subcategory TEXT DEFAULT 'Entrepreneurship',
  explicit BOOLEAN NOT NULL DEFAULT false,
  cover_url TEXT NOT NULL DEFAULT 'https://www.coachlyman.com/podcast-cover.png',
  site_url TEXT NOT NULL DEFAULT 'https://www.coachlyman.com/podcast/i-cant-to-i-will',
  spotify_show_url TEXT,
  apple_show_url TEXT,
  youtube_channel_url TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT podcast_settings_singleton CHECK (id = 1)
);

GRANT SELECT ON public.podcast_settings TO anon, authenticated;
GRANT ALL ON public.podcast_settings TO service_role;
GRANT UPDATE, INSERT ON public.podcast_settings TO authenticated;

ALTER TABLE public.podcast_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read podcast settings"
ON public.podcast_settings FOR SELECT
USING (true);

CREATE POLICY "Admins can insert podcast settings"
ON public.podcast_settings FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update podcast settings"
ON public.podcast_settings FOR UPDATE TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER podcast_settings_updated_at
BEFORE UPDATE ON public.podcast_settings
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.podcast_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
