
-- Add scheduled publishing support to blog_posts
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS scheduled_for timestamptz;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS readability_score integer;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS seo_score integer;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS eeat_score integer;
ALTER TABLE public.blog_posts ADD COLUMN IF NOT EXISTS engagement_score integer;

-- Brand voice profiles table
CREATE TABLE public.brand_voice_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  name text NOT NULL,
  tone text NOT NULL DEFAULT 'professional',
  style_notes text,
  vocabulary_preferences text,
  audience_description text,
  example_phrases text[],
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.brand_voice_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own voice profiles" ON public.brand_voice_profiles
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Social schedule posts table
CREATE TABLE public.social_scheduled_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  blog_post_id uuid REFERENCES public.blog_posts(id) ON DELETE SET NULL,
  platform text NOT NULL,
  content text NOT NULL,
  scheduled_for timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  posted_at timestamptz,
  external_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.social_scheduled_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own social posts" ON public.social_scheduled_posts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
