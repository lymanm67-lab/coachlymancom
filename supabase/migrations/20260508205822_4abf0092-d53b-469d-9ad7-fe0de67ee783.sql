
CREATE TABLE public.host_google_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  google_email TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  calendar_id TEXT NOT NULL DEFAULT 'primary',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (host_id, google_email)
);

CREATE INDEX idx_host_google_accounts_host ON public.host_google_accounts(host_id);

ALTER TABLE public.host_google_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hosts manage their own google accounts"
ON public.host_google_accounts
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.scheduling_hosts h
    WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.scheduling_hosts h
    WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()
  )
);

-- Backfill existing single-account hosts into the new table
INSERT INTO public.host_google_accounts (host_id, google_email, refresh_token, calendar_id, is_primary)
SELECT id, COALESCE(NULLIF(slug, ''), 'primary-' || id::text), google_refresh_token, COALESCE(google_calendar_id, 'primary'), true
FROM public.scheduling_hosts
WHERE google_refresh_token IS NOT NULL
ON CONFLICT (host_id, google_email) DO NOTHING;
