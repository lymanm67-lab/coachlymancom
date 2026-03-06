CREATE TABLE public.webinar_registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  agency_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  clients_served text NOT NULL,
  revenue_range text NOT NULL,
  biggest_challenge text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.webinar_registrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can register for webinars"
  ON public.webinar_registrations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(email) > 5 AND length(email) < 255 AND email ~ '^[^@]+@[^@]+\.[^@]+$'
  );

CREATE POLICY "Admins read registrations"
  ON public.webinar_registrations
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins delete registrations"
  ON public.webinar_registrations
  FOR DELETE
  TO authenticated
  USING (has_role(auth.uid(), 'admin'));