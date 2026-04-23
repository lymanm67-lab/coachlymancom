ALTER TABLE public.prospect_results
  ADD COLUMN IF NOT EXISTS linkedin_headline text,
  ADD COLUMN IF NOT EXISTS linkedin_recent_posts jsonb,
  ADD COLUMN IF NOT EXISTS personalization_snippet text,
  ADD COLUMN IF NOT EXISTS linkedin_enriched_at timestamptz;