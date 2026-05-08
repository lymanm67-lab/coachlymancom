
-- HOSTS
CREATE TABLE public.scheduling_hosts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  bio TEXT,
  avatar_url TEXT,
  timezone TEXT NOT NULL DEFAULT 'America/New_York',
  google_refresh_token TEXT,
  google_calendar_id TEXT DEFAULT 'primary',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.scheduling_hosts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active hosts" ON public.scheduling_hosts
  FOR SELECT USING (active = true);
CREATE POLICY "Hosts manage own profile" ON public.scheduling_hosts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage all hosts" ON public.scheduling_hosts
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER scheduling_hosts_updated_at BEFORE UPDATE ON public.scheduling_hosts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- EVENT TYPES
CREATE TABLE public.event_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  location_type TEXT NOT NULL DEFAULT 'google_meet', -- google_meet|zoom|phone|in_person|custom
  location_value TEXT,
  stripe_price_id TEXT,
  price_cents INTEGER,
  buffer_before INTEGER NOT NULL DEFAULT 0,
  buffer_after INTEGER NOT NULL DEFAULT 0,
  min_notice_minutes INTEGER NOT NULL DEFAULT 60,
  max_days_advance INTEGER NOT NULL DEFAULT 60,
  daily_cap INTEGER,
  custom_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (host_id, slug)
);
CREATE INDEX idx_event_types_slug ON public.event_types(slug);
ALTER TABLE public.event_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active event types" ON public.event_types
  FOR SELECT USING (
    active = true AND EXISTS (
      SELECT 1 FROM public.scheduling_hosts h
      WHERE h.id = host_id AND h.active = true
    )
  );
CREATE POLICY "Hosts manage own event types" ON public.event_types
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  );
CREATE POLICY "Admins manage all event types" ON public.event_types
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER event_types_updated_at BEFORE UPDATE ON public.event_types
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- AVAILABILITY RULES (weekly)
CREATE TABLE public.availability_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_availability_rules_host ON public.availability_rules(host_id);
ALTER TABLE public.availability_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read availability rules" ON public.availability_rules
  FOR SELECT USING (true);
CREATE POLICY "Hosts manage own rules" ON public.availability_rules
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  );
CREATE POLICY "Admins manage all rules" ON public.availability_rules
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- AVAILABILITY OVERRIDES (date-specific)
CREATE TABLE public.availability_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  override_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  is_blocked BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_availability_overrides_host_date ON public.availability_overrides(host_id, override_date);
ALTER TABLE public.availability_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read overrides" ON public.availability_overrides
  FOR SELECT USING (true);
CREATE POLICY "Hosts manage own overrides" ON public.availability_overrides
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  );
CREATE POLICY "Admins manage all overrides" ON public.availability_overrides
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

-- BOOKINGS
CREATE TABLE public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type_id UUID NOT NULL REFERENCES public.event_types(id) ON DELETE CASCADE,
  host_id UUID NOT NULL REFERENCES public.scheduling_hosts(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT,
  start_at TIMESTAMPTZ NOT NULL,
  end_at TIMESTAMPTZ NOT NULL,
  guest_timezone TEXT NOT NULL DEFAULT 'UTC',
  status TEXT NOT NULL DEFAULT 'confirmed', -- pending_payment|confirmed|canceled|completed
  google_event_id TEXT,
  meet_url TEXT,
  stripe_session_id TEXT,
  cancel_token TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  reschedule_token TEXT NOT NULL DEFAULT replace(gen_random_uuid()::text, '-', ''),
  custom_answers JSONB NOT NULL DEFAULT '{}'::jsonb,
  notes TEXT,
  reminder_24h_sent BOOLEAN NOT NULL DEFAULT false,
  reminder_1h_sent BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_bookings_host_start ON public.bookings(host_id, start_at);
CREATE INDEX idx_bookings_event_start ON public.bookings(event_type_id, start_at);
CREATE INDEX idx_bookings_cancel_token ON public.bookings(cancel_token);
CREATE INDEX idx_bookings_reschedule_token ON public.bookings(reschedule_token);
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.event_types e
      JOIN public.scheduling_hosts h ON h.id = e.host_id
      WHERE e.id = event_type_id AND e.active = true AND h.active = true AND e.host_id = bookings.host_id
    )
  );
CREATE POLICY "Hosts view own bookings" ON public.bookings
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  );
CREATE POLICY "Hosts update own bookings" ON public.bookings
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_id AND h.user_id = auth.uid())
  );
CREATE POLICY "Admins manage all bookings" ON public.bookings
  FOR ALL USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Token-based public read via security definer function (avoids exposing all bookings)
CREATE OR REPLACE FUNCTION public.get_booking_by_token(_token TEXT)
RETURNS TABLE (
  id UUID, event_type_id UUID, host_id UUID,
  guest_name TEXT, guest_email TEXT,
  start_at TIMESTAMPTZ, end_at TIMESTAMPTZ,
  guest_timezone TEXT, status TEXT, meet_url TEXT,
  cancel_token TEXT, reschedule_token TEXT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.id, b.event_type_id, b.host_id, b.guest_name, b.guest_email,
         b.start_at, b.end_at, b.guest_timezone, b.status, b.meet_url,
         b.cancel_token, b.reschedule_token
  FROM public.bookings b
  WHERE b.cancel_token = _token OR b.reschedule_token = _token
  LIMIT 1;
$$;
