
-- Trial codes table
CREATE TABLE public.iwill_trial_codes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL,
  subscriber_id UUID,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  redeemed_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '60 days'),
  redeemed_meta JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_iwill_trial_codes_email ON public.iwill_trial_codes(email);
CREATE INDEX idx_iwill_trial_codes_subscriber ON public.iwill_trial_codes(subscriber_id);

GRANT SELECT ON public.iwill_trial_codes TO authenticated;
GRANT ALL ON public.iwill_trial_codes TO service_role;

ALTER TABLE public.iwill_trial_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view trial codes"
  ON public.iwill_trial_codes
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_iwill_trial_codes_updated_at
  BEFORE UPDATE ON public.iwill_trial_codes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Extend newsletter_signups
ALTER TABLE public.newsletter_signups
  ADD COLUMN IF NOT EXISTS welcome_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS trial_code_id UUID REFERENCES public.iwill_trial_codes(id) ON DELETE SET NULL;
