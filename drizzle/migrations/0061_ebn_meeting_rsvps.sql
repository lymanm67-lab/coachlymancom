CREATE TABLE public.ebn_meeting_rsvps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_key text NOT NULL,
  email text NOT NULL,
  name text,
  token uuid NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  attending text CHECK (attending IN ('yes','maybe','no')),
  questions text CHECK (char_length(questions) <= 2000),
  responded_at timestamptz,
  sent_steps text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (meeting_key, email)
);
GRANT ALL ON public.ebn_meeting_rsvps TO service_role;
ALTER TABLE public.ebn_meeting_rsvps ENABLE ROW LEVEL SECURITY;
COMMENT ON TABLE public.ebn_meeting_rsvps IS 'Meeting attendance replies and questions; read and written only by the ebn-meeting-rsvp function (service role). No browser policies on purpose.';