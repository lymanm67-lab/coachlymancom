CREATE TABLE public.ebn_agenda_opens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stage TEXT NOT NULL,
  email TEXT NOT NULL,
  open_count INTEGER NOT NULL DEFAULT 0,
  first_opened_at TIMESTAMPTZ,
  last_opened_at TIMESTAMPTZ,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (stage, email)
);

GRANT ALL ON public.ebn_agenda_opens TO service_role;
GRANT SELECT ON public.ebn_agenda_opens TO authenticated;

ALTER TABLE public.ebn_agenda_opens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view EBN agenda opens"
ON public.ebn_agenda_opens FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX ebn_agenda_opens_stage_idx ON public.ebn_agenda_opens (stage);