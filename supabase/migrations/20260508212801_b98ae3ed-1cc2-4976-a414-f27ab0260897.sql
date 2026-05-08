CREATE TABLE public.scheduling_recurring_blocks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week >= 0 AND day_of_week <= 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_scheduling_recurring_blocks_host ON public.scheduling_recurring_blocks(host_id);

ALTER TABLE public.scheduling_recurring_blocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read recurring blocks"
  ON public.scheduling_recurring_blocks FOR SELECT USING (true);

CREATE POLICY "Hosts manage own recurring blocks"
  ON public.scheduling_recurring_blocks FOR ALL
  USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = scheduling_recurring_blocks.host_id AND h.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = scheduling_recurring_blocks.host_id AND h.user_id = auth.uid()));

CREATE POLICY "Admins manage all recurring blocks"
  ON public.scheduling_recurring_blocks FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));