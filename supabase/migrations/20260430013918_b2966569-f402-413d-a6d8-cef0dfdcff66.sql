ALTER TABLE public.broadcast_contacts
  ADD COLUMN IF NOT EXISTS email_verification_status text,
  ADD COLUMN IF NOT EXISTS email_verification_result jsonb,
  ADD COLUMN IF NOT EXISTS email_verified_at timestamptz;

CREATE INDEX IF NOT EXISTS idx_broadcast_contacts_verification_status
  ON public.broadcast_contacts(email_verification_status);