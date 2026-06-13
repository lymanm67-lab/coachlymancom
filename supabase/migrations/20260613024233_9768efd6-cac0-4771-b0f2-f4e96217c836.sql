
-- ============ podcast_shows ============
CREATE TABLE public.podcast_shows (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  cover_url TEXT,
  author TEXT NOT NULL DEFAULT 'Dr. Lyman Montgomery',
  category TEXT NOT NULL DEFAULT 'Business',
  subcategory TEXT,
  language TEXT NOT NULL DEFAULT 'en-us',
  explicit BOOLEAN NOT NULL DEFAULT false,
  copyright TEXT,
  owner_name TEXT,
  owner_email TEXT,
  link TEXT,
  default_voice_id TEXT,
  cohost_voice_id TEXT,
  intro_audio_url TEXT,
  outro_audio_url TEXT,
  itunes_type TEXT NOT NULL DEFAULT 'episodic',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.podcast_shows TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.podcast_shows TO authenticated;
GRANT ALL ON public.podcast_shows TO service_role;
ALTER TABLE public.podcast_shows ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view shows" ON public.podcast_shows FOR SELECT USING (true);
CREATE POLICY "Admins manage shows" ON public.podcast_shows FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ podcast_episodes ============
CREATE TABLE public.podcast_episodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  show_id UUID NOT NULL REFERENCES public.podcast_shows(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  episode_number INTEGER,
  season INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  source_type TEXT NOT NULL DEFAULT 'ai_solo' CHECK (source_type IN ('ai_solo','ai_dialogue','upload')),
  source_input JSONB NOT NULL DEFAULT '{}'::jsonb,
  script JSONB,
  audio_url TEXT,
  duration_seconds INTEGER,
  file_size_bytes BIGINT,
  cover_url TEXT,
  transcript TEXT,
  show_notes_md TEXT,
  itunes_episode_type TEXT NOT NULL DEFAULT 'full',
  explicit BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (show_id, slug)
);
GRANT SELECT ON public.podcast_episodes TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.podcast_episodes TO authenticated;
GRANT ALL ON public.podcast_episodes TO service_role;
ALTER TABLE public.podcast_episodes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published episodes" ON public.podcast_episodes FOR SELECT
  USING (status = 'published' OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage episodes" ON public.podcast_episodes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ podcast_voices ============
CREATE TABLE public.podcast_voices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  elevenlabs_voice_id TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'host' CHECK (role IN ('host','cohost','guest','narrator')),
  preview_url TEXT,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.podcast_voices TO authenticated;
GRANT ALL ON public.podcast_voices TO service_role;
ALTER TABLE public.podcast_voices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage voices" ON public.podcast_voices FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ============ updated_at triggers ============
CREATE TRIGGER update_podcast_shows_updated_at BEFORE UPDATE ON public.podcast_shows
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_podcast_episodes_updated_at BEFORE UPDATE ON public.podcast_episodes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_podcast_voices_updated_at BEFORE UPDATE ON public.podcast_voices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============ indexes ============
CREATE INDEX idx_podcast_episodes_show_published ON public.podcast_episodes (show_id, published_at DESC);
CREATE INDEX idx_podcast_episodes_status ON public.podcast_episodes (status);

-- ============ seed existing show + episode ============
INSERT INTO public.podcast_shows (slug, title, description, cover_url, author, category, subcategory, language, copyright, owner_name, owner_email, link, default_voice_id, itunes_type)
VALUES (
  'i-cant-to-i-will',
  'From I Can''t to I Will',
  'Break the cycle. Build the life. Real talk for entrepreneurs, founders, and leaders who refuse to stay stuck. Hosted by Dr. Lyman Montgomery.',
  'https://www.coachlyman.com/og-image.jpg',
  'Dr. Lyman Montgomery',
  'Business',
  'Entrepreneurship',
  'en-us',
  '© ' || EXTRACT(YEAR FROM now())::text || ' Coach Lyman',
  'Dr. Lyman Montgomery',
  'lymanm67@gmail.com',
  'https://www.coachlyman.com/podcast/i-cant-to-i-will',
  'gyXGf6WExgNvq2dyemv3',
  'episodic'
);

INSERT INTO public.podcast_episodes (show_id, slug, episode_number, season, title, description, status, source_type, audio_url, duration_seconds, published_at, itunes_episode_type)
SELECT
  s.id,
  'episode-1-welcome',
  1,
  1,
  'From I Can''t to I Will: Break the Cycle',
  'Welcome to the show. In this first episode we set the tone: why most people stay stuck, what it really takes to break the cycle, and the mindset shift that turns I can''t into I will.',
  'published',
  'upload',
  'https://auth.jellypod.ai/storage/v1/object/public/Podcasts/org_01K7DD3T8HE9G98T395DHKP48K/da583101-5057-460c-a29a-26ac96e89763/audio.mp3?v=908f7c29-b7b2-41c2-9e3b-c1bd5fc8b86e',
  446,
  now(),
  'full'
FROM public.podcast_shows s WHERE s.slug = 'i-cant-to-i-will';
