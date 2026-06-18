CREATE TABLE public.iwill_application_emails (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES public.iwill_guest_applications(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('received','approved','declined','scheduled','reminder')),
  recipient_email TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resend_message_id TEXT,
  error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.iwill_application_emails TO authenticated;
GRANT ALL ON public.iwill_application_emails TO service_role;

ALTER TABLE public.iwill_application_emails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read application emails" ON public.iwill_application_emails
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE INDEX idx_iwill_app_emails_app_kind ON public.iwill_application_emails(application_id, kind, sent_at DESC);