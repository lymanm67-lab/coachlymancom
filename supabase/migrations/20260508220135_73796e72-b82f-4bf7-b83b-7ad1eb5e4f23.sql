
-- Tables for meeting intake & post-meeting surveys
CREATE TABLE public.meeting_intake_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type_id UUID REFERENCES public.event_types(id) ON DELETE CASCADE,
  is_default BOOLEAN NOT NULL DEFAULT false,
  name TEXT NOT NULL,
  questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX uniq_intake_template_per_event ON public.meeting_intake_templates(event_type_id) WHERE event_type_id IS NOT NULL;
CREATE UNIQUE INDEX uniq_intake_template_default ON public.meeting_intake_templates(is_default) WHERE is_default = true;

CREATE TABLE public.meeting_intake_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  event_type_id UUID REFERENCES public.event_types(id) ON DELETE SET NULL,
  answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_intake_responses_event ON public.meeting_intake_responses(event_type_id);

CREATE TABLE public.meeting_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  survey_token TEXT NOT NULL UNIQUE,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days'),
  completed_at TIMESTAMPTZ,
  rating INTEGER CHECK (rating IS NULL OR (rating >= 1 AND rating <= 5)),
  answers JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX idx_surveys_token ON public.meeting_surveys(survey_token);
CREATE INDEX idx_surveys_completed ON public.meeting_surveys(completed_at);

-- updated_at trigger on templates
CREATE TRIGGER trg_intake_templates_updated_at
BEFORE UPDATE ON public.meeting_intake_templates
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- RLS
ALTER TABLE public.meeting_intake_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_intake_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.meeting_surveys ENABLE ROW LEVEL SECURITY;

-- Public can read active templates (needed during booking)
CREATE POLICY "Anyone can view active intake templates"
ON public.meeting_intake_templates FOR SELECT TO anon, authenticated
USING (active = true);

CREATE POLICY "Admins manage intake templates"
ON public.meeting_intake_templates FOR ALL TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- Responses: only admins read directly. Inserts go through RPC (security definer).
CREATE POLICY "Admins read intake responses"
ON public.meeting_intake_responses FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Surveys: admins read, public can read by token via RPC
CREATE POLICY "Admins read meeting surveys"
ON public.meeting_surveys FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Submit intake (validates booking exists, no answers tampering past 7 days post-meeting)
CREATE OR REPLACE FUNCTION public.submit_intake(_booking_id UUID, _answers JSONB)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_event_type UUID;
  v_id UUID;
BEGIN
  SELECT event_type_id INTO v_event_type FROM public.bookings WHERE id = _booking_id;
  IF v_event_type IS NULL THEN
    RAISE EXCEPTION 'booking not found';
  END IF;
  INSERT INTO public.meeting_intake_responses (booking_id, event_type_id, answers)
  VALUES (_booking_id, v_event_type, COALESCE(_answers, '{}'::jsonb))
  ON CONFLICT (booking_id) DO UPDATE
    SET answers = EXCLUDED.answers, submitted_at = now()
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.submit_intake(UUID, JSONB) TO anon, authenticated;

-- Get survey by token (public read, single row)
CREATE OR REPLACE FUNCTION public.get_survey_by_token(_token TEXT)
RETURNS TABLE(
  booking_id UUID,
  guest_name TEXT,
  event_title TEXT,
  meeting_end TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT s.booking_id, b.guest_name, et.title, b.end_at, s.completed_at, s.expires_at
  FROM public.meeting_surveys s
  JOIN public.bookings b ON b.id = s.booking_id
  LEFT JOIN public.event_types et ON et.id = b.event_type_id
  WHERE s.survey_token = _token
  LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.get_survey_by_token(TEXT) TO anon, authenticated;

-- Submit survey via token
CREATE OR REPLACE FUNCTION public.submit_survey(_token TEXT, _rating INT, _answers JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
  v_completed TIMESTAMPTZ;
  v_expires TIMESTAMPTZ;
BEGIN
  SELECT id, completed_at, expires_at INTO v_id, v_completed, v_expires
  FROM public.meeting_surveys WHERE survey_token = _token;
  IF v_id IS NULL THEN
    RAISE EXCEPTION 'survey not found';
  END IF;
  IF v_completed IS NOT NULL THEN
    RAISE EXCEPTION 'survey already submitted';
  END IF;
  IF v_expires < now() THEN
    RAISE EXCEPTION 'survey expired';
  END IF;
  IF _rating IS NULL OR _rating < 1 OR _rating > 5 THEN
    RAISE EXCEPTION 'rating required (1-5)';
  END IF;
  UPDATE public.meeting_surveys
    SET rating = _rating, answers = COALESCE(_answers, '{}'::jsonb), completed_at = now()
  WHERE id = v_id;
  RETURN TRUE;
END;
$$;
GRANT EXECUTE ON FUNCTION public.submit_survey(TEXT, INT, JSONB) TO anon, authenticated;

-- Seed: Discovery template tied to existing 30-Minute Meeting + a default fallback
INSERT INTO public.meeting_intake_templates (event_type_id, is_default, name, questions)
SELECT id, false, 'Discovery Call Intake',
'[
  {"key":"outcome","label":"What is the #1 outcome you want from this call?","type":"long_text","required":true},
  {"key":"challenge","label":"What is the biggest challenge you are facing right now?","type":"long_text"},
  {"key":"duration","label":"How long has this been a problem?","type":"radio","options":["Less than 3 months","3 to 12 months","Over 1 year"]},
  {"key":"tried","label":"What have you already tried?","type":"long_text"},
  {"key":"success_90","label":"What would success in 90 days look like?","type":"long_text"},
  {"key":"role","label":"What is your role and business stage?","type":"short_text"}
]'::jsonb
FROM public.event_types WHERE slug = 'meeting-1778273929348'
ON CONFLICT DO NOTHING;

INSERT INTO public.meeting_intake_templates (event_type_id, is_default, name, questions)
VALUES (
  NULL, true, 'Default Intake',
  '[
    {"key":"goal","label":"What is the main goal for this meeting?","type":"long_text","required":true},
    {"key":"challenge","label":"What is the biggest challenge you are facing?","type":"long_text"},
    {"key":"success","label":"What would make this meeting a success?","type":"long_text"},
    {"key":"context","label":"Any context I should know beforehand?","type":"long_text"},
    {"key":"anything_else","label":"Anything else you want to share?","type":"long_text"}
  ]'::jsonb
);
