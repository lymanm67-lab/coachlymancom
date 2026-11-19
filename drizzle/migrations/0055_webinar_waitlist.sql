CREATE TABLE public.webinar_waitlist (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_slug text NOT NULL,
  first_name text NOT NULL,
  email text NOT NULL,
  notified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT webinar_waitlist_unique UNIQUE (webinar_slug, email)
);
CREATE INDEX webinar_waitlist_created_idx ON public.webinar_waitlist (webinar_slug, created_at DESC);

GRANT SELECT, DELETE ON public.webinar_waitlist TO authenticated;
GRANT ALL ON public.webinar_waitlist TO service_role;

ALTER TABLE public.webinar_waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins read waitlist" ON public.webinar_waitlist
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins remove waitlist entries" ON public.webinar_waitlist
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));