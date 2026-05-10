
ALTER TABLE public.quick_send_views
  ADD COLUMN IF NOT EXISTS notified_at timestamptz;
