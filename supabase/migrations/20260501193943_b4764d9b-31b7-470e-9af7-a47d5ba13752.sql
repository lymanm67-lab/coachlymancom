ALTER TABLE public.prospect_results
  ADD COLUMN IF NOT EXISTS email_confidence INTEGER CHECK (email_confidence IS NULL OR (email_confidence >= 0 AND email_confidence <= 100)),
  ADD COLUMN IF NOT EXISTS enrichment_source TEXT[] DEFAULT ARRAY[]::TEXT[];

CREATE INDEX IF NOT EXISTS idx_prospect_results_email_confidence ON public.prospect_results(email_confidence) WHERE email_confidence IS NOT NULL;