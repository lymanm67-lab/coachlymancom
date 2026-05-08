ALTER TABLE public.scheduling_hosts
  ADD COLUMN IF NOT EXISTS outlook_refresh_token text,
  ADD COLUMN IF NOT EXISTS outlook_calendar_id text DEFAULT 'primary',
  ADD COLUMN IF NOT EXISTS outlook_email text,
  ADD COLUMN IF NOT EXISTS outlook_connected_at timestamptz;

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS outlook_event_id text;