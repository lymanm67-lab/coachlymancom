ALTER TABLE public.webinars
  ADD COLUMN IF NOT EXISTS reminders_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS sms_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS ai_notes text,
  ADD COLUMN IF NOT EXISTS challenge_id uuid,
  ADD COLUMN IF NOT EXISTS challenge_day integer;

ALTER TABLE public.webinar_registrants
  ADD COLUMN IF NOT EXISTS ab_variant text NOT NULL DEFAULT (CASE WHEN random() < 0.5 THEN 'A' ELSE 'B' END),
  ADD COLUMN IF NOT EXISTS reminders_stopped boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS watch_seconds integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS max_position integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_seen_at timestamptz,
  ADD COLUMN IF NOT EXISTS offer_clicked_at timestamptz,
  ADD COLUMN IF NOT EXISTS purchased_at timestamptz,
  ADD COLUMN IF NOT EXISTS ai_day date,
  ADD COLUMN IF NOT EXISTS ai_count integer NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS webinar_registrants_session_idx ON public.webinar_registrants(webinar_id, session_start);

CREATE TABLE public.webinar_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_challenges TO authenticated;
GRANT ALL ON public.webinar_challenges TO service_role;
ALTER TABLE public.webinar_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage challenges" ON public.webinar_challenges FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
ALTER TABLE public.webinars ADD CONSTRAINT webinars_challenge_fk FOREIGN KEY (challenge_id) REFERENCES public.webinar_challenges(id) ON DELETE SET NULL;

CREATE TABLE public.webinar_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  registrant_id uuid NOT NULL REFERENCES public.webinar_registrants(id) ON DELETE CASCADE,
  kind text NOT NULL,
  channel text NOT NULL DEFAULT 'email',
  variant text,
  error text,
  sent_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (registrant_id, kind, channel)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_messages TO authenticated;
GRANT ALL ON public.webinar_messages TO service_role;
ALTER TABLE public.webinar_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read webinar messages" ON public.webinar_messages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.webinar_moments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid NOT NULL REFERENCES public.webinars(id) ON DELETE CASCADE,
  at_second integer NOT NULL DEFAULT 0,
  kind text NOT NULL CHECK (kind IN ('offer','poll','handout','chat')),
  title text,
  body text,
  url text,
  author text,
  options text[] NOT NULL DEFAULT '{}',
  countdown_minutes integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webinar_moments_webinar_idx ON public.webinar_moments(webinar_id, at_second);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_moments TO authenticated;
GRANT ALL ON public.webinar_moments TO service_role;
ALTER TABLE public.webinar_moments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage moments" ON public.webinar_moments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.webinar_chat (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid NOT NULL REFERENCES public.webinars(id) ON DELETE CASCADE,
  session_start timestamptz NOT NULL,
  registrant_id uuid REFERENCES public.webinar_registrants(id) ON DELETE CASCADE,
  name text NOT NULL,
  message text NOT NULL,
  is_host boolean NOT NULL DEFAULT false,
  hidden boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX webinar_chat_session_idx ON public.webinar_chat(webinar_id, session_start, created_at);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_chat TO authenticated;
GRANT ALL ON public.webinar_chat TO service_role;
ALTER TABLE public.webinar_chat ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage chat" ON public.webinar_chat FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.webinar_poll_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  moment_id uuid NOT NULL REFERENCES public.webinar_moments(id) ON DELETE CASCADE,
  registrant_id uuid NOT NULL REFERENCES public.webinar_registrants(id) ON DELETE CASCADE,
  choice integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (moment_id, registrant_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_poll_votes TO authenticated;
GRANT ALL ON public.webinar_poll_votes TO service_role;
ALTER TABLE public.webinar_poll_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read poll votes" ON public.webinar_poll_votes FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.webinar_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid NOT NULL REFERENCES public.webinars(id) ON DELETE CASCADE,
  registrant_id uuid REFERENCES public.webinar_registrants(id) ON DELETE CASCADE,
  question text NOT NULL,
  answer text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_questions TO authenticated;
GRANT ALL ON public.webinar_questions TO service_role;
ALTER TABLE public.webinar_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read questions" ON public.webinar_questions FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.get_public_challenge(_slug text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('title',c.title,'description',c.description,
    'days', coalesce((SELECT jsonb_agg(jsonb_build_object('day',w.challenge_day,'slug',w.slug,'title',w.title,'subtitle',w.subtitle)
                       ORDER BY w.challenge_day NULLS LAST, w.created_at)
                      FROM public.webinars w WHERE w.challenge_id=c.id AND w.published), '[]'::jsonb))
  FROM public.webinar_challenges c WHERE c.slug=_slug AND c.published LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.get_public_challenge(text) TO anon, authenticated;