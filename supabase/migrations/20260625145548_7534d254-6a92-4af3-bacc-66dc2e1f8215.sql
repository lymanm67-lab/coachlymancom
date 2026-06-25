
CREATE TABLE public.newsletter_signups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL,
  source TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_term TEXT,
  utm_content TEXT,
  beehiiv_subscriber_id TEXT,
  beehiiv_status TEXT,
  user_agent TEXT,
  referrer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_newsletter_signups_email ON public.newsletter_signups (email);
CREATE INDEX idx_newsletter_signups_created_at ON public.newsletter_signups (created_at DESC);

GRANT ALL ON public.newsletter_signups TO service_role;
GRANT SELECT ON public.newsletter_signups TO authenticated;

ALTER TABLE public.newsletter_signups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view newsletter signups"
ON public.newsletter_signups FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
