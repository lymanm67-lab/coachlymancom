ALTER TABLE public.iwill_episodes
  ADD COLUMN IF NOT EXISTS google_event_id text,
  ADD COLUMN IF NOT EXISTS calendar_synced_at timestamptz,
  ADD COLUMN IF NOT EXISTS calendar_updated_at timestamptz,
  ADD COLUMN IF NOT EXISTS session_end_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminders_enabled boolean NOT NULL DEFAULT true;

CREATE UNIQUE INDEX IF NOT EXISTS iwill_episodes_google_event_id_key
  ON public.iwill_episodes (google_event_id) WHERE google_event_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.podcast_reminders (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  episode_id uuid NOT NULL REFERENCES public.iwill_episodes(id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.iwill_guest_applications(id) ON DELETE SET NULL,
  offset_key text NOT NULL CHECK (offset_key IN ('7d','3d','day_of','1h')),
  channel text NOT NULL CHECK (channel IN ('email','sms')),
  recipient text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','skipped')),
  provider_message_id text,
  error text,
  sent_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS podcast_reminders_unique_send
  ON public.podcast_reminders (episode_id, offset_key, channel);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.podcast_reminders TO authenticated;
GRANT ALL ON public.podcast_reminders TO service_role;

ALTER TABLE public.podcast_reminders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage podcast reminders"
  ON public.podcast_reminders FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_podcast_reminders_updated_at
  BEFORE UPDATE ON public.podcast_reminders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();