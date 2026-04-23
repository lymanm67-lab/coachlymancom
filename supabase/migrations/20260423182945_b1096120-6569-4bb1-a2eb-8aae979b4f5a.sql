ALTER TABLE public.prospect_results
  ADD COLUMN IF NOT EXISTS intent_score integer,
  ADD COLUMN IF NOT EXISTS intent_signals jsonb,
  ADD COLUMN IF NOT EXISTS tech_stack text[],
  ADD COLUMN IF NOT EXISTS intent_enriched_at timestamptz;