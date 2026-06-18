ALTER TABLE public.podcast_settings
  ADD COLUMN IF NOT EXISTS recording_day_of_week smallint DEFAULT 4,
  ADD COLUMN IF NOT EXISTS recording_start_time time DEFAULT '19:30',
  ADD COLUMN IF NOT EXISTS recording_end_time time DEFAULT '20:15',
  ADD COLUMN IF NOT EXISTS recording_timezone text DEFAULT 'America/New_York';

UPDATE public.podcast_settings
SET recording_day_of_week = 4,
    recording_start_time = '19:30',
    recording_end_time = '20:15',
    recording_timezone = COALESCE(recording_timezone, 'America/New_York')
WHERE id = 1;