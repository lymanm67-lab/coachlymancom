ALTER TABLE funnels ADD COLUMN IF NOT EXISTS otm_audio_url text;
ALTER TABLE funnels ADD COLUMN IF NOT EXISTS bump_audio_url text;
ALTER TABLE funnels ADD COLUMN IF NOT EXISTS downsell_audio_url text;
ALTER TABLE funnels ADD COLUMN IF NOT EXISTS thankyou_audio_url text;