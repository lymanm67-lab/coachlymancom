ALTER TABLE public.ebn_agendas ADD COLUMN IF NOT EXISTS recording_url text;
ALTER TABLE public.ebn_agendas ADD COLUMN IF NOT EXISTS recording_title text;
COMMENT ON COLUMN public.ebn_agendas.recording_url IS 'Link to the recorded meeting (Zoom on-demand, YouTube, or hosted mp4). Shown in the Watch previous meetings section.';
COMMENT ON COLUMN public.ebn_agendas.recording_title IS 'Optional display title for the recording; falls back to the agenda title.';