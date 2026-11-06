ALTER TABLE public.ebn_submissions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE public.ebn_submissions ADD COLUMN IF NOT EXISTS submitter_name text, ADD COLUMN IF NOT EXISTS submitter_email text;