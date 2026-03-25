
-- E-Sign Audit Trail: Add signature metadata columns to promissory_notes
ALTER TABLE public.promissory_notes 
  ADD COLUMN IF NOT EXISTS signer_ip text,
  ADD COLUMN IF NOT EXISTS signer_user_agent text,
  ADD COLUMN IF NOT EXISTS signature_hash text,
  ADD COLUMN IF NOT EXISTS esign_consent_text text,
  ADD COLUMN IF NOT EXISTS esign_consent_accepted_at timestamptz;

-- Payment Reminder Tracking
CREATE TABLE IF NOT EXISTS public.promissory_payment_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid REFERENCES public.promissory_payments(id) ON DELETE CASCADE NOT NULL,
  note_id uuid REFERENCES public.promissory_notes(id) ON DELETE CASCADE NOT NULL,
  reminder_type text NOT NULL DEFAULT 'upcoming',
  sent_at timestamptz NOT NULL DEFAULT now(),
  channel text NOT NULL DEFAULT 'email',
  status text NOT NULL DEFAULT 'sent',
  error_message text
);

ALTER TABLE public.promissory_payment_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own reminders" ON public.promissory_payment_reminders
  FOR SELECT TO authenticated
  USING (note_id IN (SELECT id FROM public.promissory_notes WHERE user_id = auth.uid()));

-- Add last_reminder_sent_at to payments for dedup
ALTER TABLE public.promissory_payments
  ADD COLUMN IF NOT EXISTS last_reminder_sent_at timestamptz;
