
-- Add framework columns to rejection_journal
ALTER TABLE public.rejection_journal
  ADD COLUMN IF NOT EXISTS cant_letter text,
  ADD COLUMN IF NOT EXISTS fist_stage text,
  ADD COLUMN IF NOT EXISTS mask_type text,
  ADD COLUMN IF NOT EXISTS ai_reframe text;

-- Add masks_removed to courage_profiles
ALTER TABLE public.courage_profiles
  ADD COLUMN IF NOT EXISTS masks_removed integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS masks_identified jsonb DEFAULT '[]'::jsonb;
