
-- GBP Locations
CREATE TABLE public.gbp_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  account_id TEXT NOT NULL,
  location_id TEXT NOT NULL,
  location_name TEXT NOT NULL,
  address TEXT,
  phone TEXT,
  website TEXT,
  category TEXT,
  is_primary BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, location_id)
);

ALTER TABLE public.gbp_locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GBP locations" ON public.gbp_locations FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own GBP locations" ON public.gbp_locations FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own GBP locations" ON public.gbp_locations FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own GBP locations" ON public.gbp_locations FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- GBP Posts
CREATE TABLE public.gbp_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES public.gbp_locations(id) ON DELETE CASCADE,
  google_post_id TEXT,
  content TEXT NOT NULL,
  post_type TEXT NOT NULL DEFAULT 'STANDARD',
  media_url TEXT,
  call_to_action_type TEXT,
  call_to_action_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.gbp_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GBP posts" ON public.gbp_posts FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own GBP posts" ON public.gbp_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own GBP posts" ON public.gbp_posts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own GBP posts" ON public.gbp_posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

-- GBP Reviews
CREATE TABLE public.gbp_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES public.gbp_locations(id) ON DELETE CASCADE,
  google_review_id TEXT UNIQUE,
  reviewer_name TEXT,
  reviewer_photo_url TEXT,
  rating INTEGER NOT NULL,
  comment TEXT,
  sentiment TEXT,
  reply TEXT,
  replied_at TIMESTAMPTZ,
  auto_replied BOOLEAN DEFAULT false,
  review_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.gbp_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GBP reviews" ON public.gbp_reviews FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own GBP reviews" ON public.gbp_reviews FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own GBP reviews" ON public.gbp_reviews FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- GBP Questions
CREATE TABLE public.gbp_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  location_id UUID NOT NULL REFERENCES public.gbp_locations(id) ON DELETE CASCADE,
  google_question_id TEXT UNIQUE,
  question_text TEXT NOT NULL,
  questioner_name TEXT,
  answer_text TEXT,
  answered_at TIMESTAMPTZ,
  auto_answered BOOLEAN DEFAULT false,
  question_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.gbp_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own GBP questions" ON public.gbp_questions FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own GBP questions" ON public.gbp_questions FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own GBP questions" ON public.gbp_questions FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
