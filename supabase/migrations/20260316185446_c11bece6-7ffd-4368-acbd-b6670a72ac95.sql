
-- Rejection Journal entries
CREATE TABLE public.rejection_journal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  situation TEXT NOT NULL,
  interpretation TEXT,
  emotion TEXT,
  truth TEXT,
  action_taken TEXT,
  domain TEXT NOT NULL DEFAULT 'personal' CHECK (domain IN ('personal', 'family', 'work')),
  rejection_type TEXT,
  courage_points INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.rejection_journal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own journal entries"
  ON public.rejection_journal FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Courage missions (daily courage loop)
CREATE TABLE public.courage_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  domain TEXT NOT NULL DEFAULT 'personal' CHECK (domain IN ('personal', 'family', 'work')),
  difficulty_level INTEGER NOT NULL DEFAULT 1 CHECK (difficulty_level BETWEEN 1 AND 5),
  courage_points INTEGER NOT NULL DEFAULT 10,
  reflection_prompt TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.courage_missions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active missions"
  ON public.courage_missions FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- User mission completions
CREATE TABLE public.courage_mission_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  mission_id UUID REFERENCES public.courage_missions(id) ON DELETE CASCADE NOT NULL,
  reflection TEXT,
  courage_points INTEGER NOT NULL DEFAULT 10,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.courage_mission_completions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own completions"
  ON public.courage_mission_completions FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Courage streaks and scores
CREATE TABLE public.courage_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  courage_index INTEGER NOT NULL DEFAULT 0,
  total_rejections_logged INTEGER NOT NULL DEFAULT 0,
  total_missions_completed INTEGER NOT NULL DEFAULT 0,
  total_journal_entries INTEGER NOT NULL DEFAULT 0,
  current_streak INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  last_activity_date DATE,
  challenge_rejections INTEGER NOT NULL DEFAULT 0,
  challenge_started_at TIMESTAMPTZ,
  challenge_completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.courage_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own courage profile"
  ON public.courage_profiles FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
