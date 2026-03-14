ALTER TABLE public.funnels
  ADD COLUMN IF NOT EXISTS otm_video_url text,
  ADD COLUMN IF NOT EXISTS downsell_video_url text,
  ADD COLUMN IF NOT EXISTS high_ticket_video_url text;