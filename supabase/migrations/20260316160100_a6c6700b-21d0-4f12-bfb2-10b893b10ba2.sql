
-- Audio Library categories
CREATE TABLE public.audio_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  icon text DEFAULT 'BookOpen',
  color text DEFAULT 'text-accent',
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.audio_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read categories" ON public.audio_categories FOR SELECT USING (true);

-- Audio series (audiobooks, lesson series, etc.)
CREATE TABLE public.audio_series (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES public.audio_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  cover_image_url text,
  is_published boolean DEFAULT false,
  access_tier text DEFAULT 'free' CHECK (access_tier IN ('free', 'standard', 'premium')),
  total_duration_seconds int DEFAULT 0,
  track_count int DEFAULT 0,
  sort_order int DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.audio_series ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published series" ON public.audio_series FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage series" ON public.audio_series FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Audio tracks
CREATE TABLE public.audio_tracks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  series_id uuid REFERENCES public.audio_series(id) ON DELETE SET NULL,
  category_id uuid REFERENCES public.audio_categories(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  audio_url text,
  duration_seconds int DEFAULT 0,
  track_number int DEFAULT 1,
  content_type text DEFAULT 'lesson' CHECK (content_type IN ('audiobook_chapter', 'podcast', 'daily_wisdom', 'lesson', 'devotional', 'compliance', 'course_module')),
  access_tier text DEFAULT 'free' CHECK (access_tier IN ('free', 'standard', 'premium')),
  is_published boolean DEFAULT false,
  is_daily_wisdom boolean DEFAULT false,
  daily_wisdom_date date,
  transcript text,
  source_content_id text,
  source_content_type text,
  play_count int DEFAULT 0,
  cover_image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.audio_tracks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read published tracks" ON public.audio_tracks FOR SELECT USING (is_published = true);
CREATE POLICY "Admins can manage tracks" ON public.audio_tracks FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- User bookmarks
CREATE TABLE public.audio_bookmarks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id uuid NOT NULL REFERENCES public.audio_tracks(id) ON DELETE CASCADE,
  position_seconds int DEFAULT 0,
  note text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, track_id, position_seconds)
);

ALTER TABLE public.audio_bookmarks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own bookmarks" ON public.audio_bookmarks FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Listen history
CREATE TABLE public.audio_listen_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  track_id uuid NOT NULL REFERENCES public.audio_tracks(id) ON DELETE CASCADE,
  progress_seconds int DEFAULT 0,
  completed boolean DEFAULT false,
  last_played_at timestamptz DEFAULT now(),
  UNIQUE(user_id, track_id)
);

ALTER TABLE public.audio_listen_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own history" ON public.audio_listen_history FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Audio subscriptions
CREATE TABLE public.audio_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'standard', 'premium')),
  stripe_subscription_id text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'canceled', 'past_due', 'expired')),
  current_period_end timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.audio_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own subscription" ON public.audio_subscriptions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins manage subscriptions" ON public.audio_subscriptions FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Seed categories
INSERT INTO public.audio_categories (name, slug, description, icon, color, sort_order) VALUES
('Leadership & Personal Growth', 'leadership', 'Develop your leadership mindset and personal effectiveness', 'Target', 'text-amber-400', 1),
('Faith & Spiritual Insight', 'faith', 'Deepen your faith and spiritual understanding', 'Heart', 'text-rose-400', 2),
('Sacred Greeks Teachings', 'sacred-greeks', 'Explore the wisdom of the Sacred Greeks', 'BookOpen', 'text-violet-400', 3),
('Compliance & Professional Development', 'compliance', 'Master compliance and professional standards', 'Shield', 'text-emerald-400', 4),
('Focused Driven Coaching Lessons', 'coaching', 'Practical coaching lessons for focused success', 'Compass', 'text-cyan-400', 5),
('Audiobooks by Dr. Lyman Montgomery', 'audiobooks', 'Full audiobook narrations by Dr. Lyman Montgomery', 'Headphones', 'text-indigo-400', 6);

-- Trigger for updated_at
CREATE TRIGGER update_audio_series_updated_at BEFORE UPDATE ON public.audio_series FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_audio_tracks_updated_at BEFORE UPDATE ON public.audio_tracks FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_audio_subscriptions_updated_at BEFORE UPDATE ON public.audio_subscriptions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
