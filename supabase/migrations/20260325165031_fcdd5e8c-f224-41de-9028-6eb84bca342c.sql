
ALTER TABLE public.proposals
  ADD COLUMN IF NOT EXISTS tts_overview text,
  ADD COLUMN IF NOT EXISTS demo_audio_url text,
  ADD COLUMN IF NOT EXISTS demo_date date;

ALTER TABLE public.agreements
  ADD COLUMN IF NOT EXISTS tts_overview text,
  ADD COLUMN IF NOT EXISTS demo_audio_url text,
  ADD COLUMN IF NOT EXISTS demo_date date;

ALTER TABLE public.promissory_notes
  ADD COLUMN IF NOT EXISTS tts_overview text,
  ADD COLUMN IF NOT EXISTS demo_audio_url text,
  ADD COLUMN IF NOT EXISTS demo_date date;
