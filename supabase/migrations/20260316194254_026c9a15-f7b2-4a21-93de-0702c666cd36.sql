
-- Simulator results table
CREATE TABLE public.simulator_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  scenario_id TEXT NOT NULL,
  domain TEXT NOT NULL DEFAULT 'work',
  choice_index INTEGER,
  choice_type TEXT NOT NULL DEFAULT 'reframe',
  free_response TEXT,
  ai_analysis JSONB,
  courage_points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.simulator_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own simulator results" ON public.simulator_results
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Shield coach sessions table
CREATE TABLE public.shield_coach_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'New Session',
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.shield_coach_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own shield sessions" ON public.shield_coach_sessions
  FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- Courage leaderboard view (anonymous - shows display names only)
CREATE OR REPLACE VIEW public.courage_leaderboard AS
SELECT
  p.display_name,
  cp.courage_index,
  cp.total_rejections_logged,
  cp.current_streak,
  cp.total_missions_completed,
  cp.challenge_rejections
FROM public.courage_profiles cp
JOIN public.profiles p ON p.user_id = cp.user_id
WHERE cp.courage_index > 0
ORDER BY cp.courage_index DESC
LIMIT 50;

-- Function to update streak on journal entry
CREATE OR REPLACE FUNCTION public.update_courage_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_last_date DATE;
  v_current_streak INTEGER;
  v_longest_streak INTEGER;
BEGIN
  SELECT last_activity_date::date, current_streak, longest_streak
  INTO v_last_date, v_current_streak, v_longest_streak
  FROM courage_profiles
  WHERE user_id = NEW.user_id;

  IF v_last_date IS NULL OR (CURRENT_DATE - v_last_date) > 1 THEN
    v_current_streak := 1;
  ELSIF (CURRENT_DATE - v_last_date) = 1 THEN
    v_current_streak := COALESCE(v_current_streak, 0) + 1;
  END IF;

  IF v_current_streak > COALESCE(v_longest_streak, 0) THEN
    v_longest_streak := v_current_streak;
  END IF;

  UPDATE courage_profiles
  SET current_streak = v_current_streak,
      longest_streak = v_longest_streak,
      last_activity_date = CURRENT_DATE::text,
      updated_at = now()
  WHERE user_id = NEW.user_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_update_streak_on_journal
AFTER INSERT ON public.rejection_journal
FOR EACH ROW
EXECUTE FUNCTION public.update_courage_streak();
