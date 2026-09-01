CREATE TABLE public.ebn_agenda_sends (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stage TEXT NOT NULL,
  subject TEXT,
  recipients INTEGER NOT NULL DEFAULT 0,
  sent INTEGER NOT NULL DEFAULT 0,
  failed INTEGER NOT NULL DEFAULT 0,
  detail JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ebn_agenda_sends TO authenticated;
GRANT ALL ON public.ebn_agenda_sends TO service_role;
ALTER TABLE public.ebn_agenda_sends ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view EBN agenda sends" ON public.ebn_agenda_sends FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));