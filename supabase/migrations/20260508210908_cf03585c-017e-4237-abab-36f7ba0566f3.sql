
CREATE TABLE public.host_outlook_accounts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  outlook_email TEXT NOT NULL,
  refresh_token TEXT NOT NULL,
  calendar_id TEXT NOT NULL DEFAULT 'primary',
  is_primary BOOLEAN NOT NULL DEFAULT false,
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (host_id, outlook_email)
);

CREATE INDEX idx_host_outlook_accounts_host ON public.host_outlook_accounts(host_id);

ALTER TABLE public.host_outlook_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hosts manage their own outlook accounts"
ON public.host_outlook_accounts
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.scheduling_hosts h
    WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.scheduling_hosts h
    WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()
  )
);
