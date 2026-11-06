CREATE TABLE public.ebn_volunteer_signups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_key text NOT NULL,
  event_title text NOT NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  text_reminders boolean NOT NULL DEFAULT false,
  guests integer NOT NULL DEFAULT 0,
  notes text,
  user_id uuid,
  member_level text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ebn_volunteer_signups_event_idx
  ON public.ebn_volunteer_signups (event_key, created_at DESC);

GRANT SELECT ON public.ebn_volunteer_signups TO authenticated;
GRANT ALL ON public.ebn_volunteer_signups TO service_role;

ALTER TABLE public.ebn_volunteer_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hub approvers can read volunteer signups"
  ON public.ebn_volunteer_signups FOR SELECT TO authenticated
  USING (public.ebn_level_rank(auth.uid()) >= 4);