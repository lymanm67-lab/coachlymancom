
-- Enum for poll types
CREATE TYPE public.live_poll_type AS ENUM ('mc', 'wordcloud', 'rating', 'text', 'quiz', 'ranking');
CREATE TYPE public.live_session_status AS ENUM ('draft', 'live', 'closed');

-- Sessions
CREATE TABLE public.live_poll_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled Session',
  join_code TEXT NOT NULL UNIQUE,
  status public.live_session_status NOT NULL DEFAULT 'draft',
  active_poll_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Polls
CREATE TABLE public.live_polls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.live_poll_sessions(id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  type public.live_poll_type NOT NULL DEFAULT 'mc',
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer JSONB,
  order_index INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Votes
CREATE TABLE public.live_poll_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  poll_id UUID NOT NULL REFERENCES public.live_polls(id) ON DELETE CASCADE,
  participant_id TEXT NOT NULL,
  answer JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (poll_id, participant_id)
);

-- Indexes
CREATE INDEX idx_live_polls_session ON public.live_polls(session_id, order_index);
CREATE INDEX idx_live_poll_votes_poll ON public.live_poll_votes(poll_id);
CREATE INDEX idx_live_poll_sessions_join_code ON public.live_poll_sessions(join_code);

-- updated_at triggers
CREATE TRIGGER trg_live_poll_sessions_updated
  BEFORE UPDATE ON public.live_poll_sessions
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_live_polls_updated
  BEFORE UPDATE ON public.live_polls
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.live_poll_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_polls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.live_poll_votes ENABLE ROW LEVEL SECURITY;

-- Sessions policies
CREATE POLICY "Owners manage their sessions"
  ON public.live_poll_sessions FOR ALL
  USING (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = owner_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can view live sessions"
  ON public.live_poll_sessions FOR SELECT
  USING (status = 'live');

-- Polls policies
CREATE POLICY "Session owners manage polls"
  ON public.live_polls FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.live_poll_sessions s
      WHERE s.id = session_id
        AND (s.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.live_poll_sessions s
      WHERE s.id = session_id
        AND (s.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
    )
  );

CREATE POLICY "Anyone can view polls of live sessions"
  ON public.live_polls FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.live_poll_sessions s
      WHERE s.id = session_id AND s.status = 'live'
    )
  );

-- Votes policies
CREATE POLICY "Owners view votes on their polls"
  ON public.live_poll_votes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.live_polls p
      JOIN public.live_poll_sessions s ON s.id = p.session_id
      WHERE p.id = poll_id
        AND (s.owner_id = auth.uid() OR public.has_role(auth.uid(), 'admin'))
    )
  );

CREATE POLICY "Anyone can view vote tallies on live polls"
  ON public.live_poll_votes FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.live_polls p
      JOIN public.live_poll_sessions s ON s.id = p.session_id
      WHERE p.id = poll_id AND s.status = 'live'
    )
  );

CREATE POLICY "Anyone can vote on live polls"
  ON public.live_poll_votes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.live_polls p
      JOIN public.live_poll_sessions s ON s.id = p.session_id
      WHERE p.id = poll_id AND s.status = 'live'
    )
  );

-- Realtime
ALTER TABLE public.live_poll_sessions REPLICA IDENTITY FULL;
ALTER TABLE public.live_polls REPLICA IDENTITY FULL;
ALTER TABLE public.live_poll_votes REPLICA IDENTITY FULL;

ALTER PUBLICATION supabase_realtime ADD TABLE public.live_poll_sessions;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_polls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.live_poll_votes;
