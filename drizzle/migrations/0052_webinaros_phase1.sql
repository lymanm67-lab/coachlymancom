CREATE TABLE public.webinars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  description text,
  presenter text,
  video_path text,
  duration_minutes integer NOT NULL DEFAULT 60,
  schedule_type text NOT NULL DEFAULT 'jit',
  jit_interval_minutes integer NOT NULL DEFAULT 15,
  daily_times text[] NOT NULL DEFAULT '{}',
  fixed_times timestamptz[] NOT NULL DEFAULT '{}',
  timezone text NOT NULL DEFAULT 'America/New_York',
  replay_hours integer NOT NULL DEFAULT 48,
  offer_title text,
  offer_url text,
  offer_at_minute integer,
  published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinars TO authenticated;
GRANT ALL ON public.webinars TO service_role;
ALTER TABLE public.webinars ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage webinars" ON public.webinars FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER webinars_updated BEFORE UPDATE ON public.webinars FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.webinar_registrants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  webinar_id uuid NOT NULL REFERENCES public.webinars(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  session_start timestamptz NOT NULL,
  room_token text NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(18),'hex'),
  joined_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.webinar_registrants TO authenticated;
GRANT ALL ON public.webinar_registrants TO service_role;
ALTER TABLE public.webinar_registrants ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage registrants" ON public.webinar_registrants FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.get_public_webinar(_slug text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('id',id,'slug',slug,'title',title,'subtitle',subtitle,'description',description,
    'presenter',presenter,'duration_minutes',duration_minutes,'schedule_type',schedule_type,
    'jit_interval_minutes',jit_interval_minutes,'daily_times',daily_times,'fixed_times',fixed_times,
    'timezone',timezone,'replay_hours',replay_hours)
  FROM public.webinars WHERE slug=_slug AND published LIMIT 1
$$;
GRANT EXECUTE ON FUNCTION public.get_public_webinar(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.register_webinar(_slug text, _name text, _email text, _phone text, _session_start timestamptz)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE w public.webinars; tok text;
BEGIN
  SELECT * INTO w FROM public.webinars WHERE slug=_slug AND published;
  IF w.id IS NULL THEN RAISE EXCEPTION 'Webinar not found'; END IF;
  IF length(trim(coalesce(_name,'')))<1 OR length(_name)>120 THEN RAISE EXCEPTION 'Name required'; END IF;
  IF _email !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' OR length(_email)>255 THEN RAISE EXCEPTION 'Valid email required'; END IF;
  IF _session_start < now() - interval '2 hours' OR _session_start > now() + interval '90 days' THEN RAISE EXCEPTION 'Invalid session'; END IF;
  INSERT INTO public.webinar_registrants(webinar_id,name,email,phone,session_start)
  VALUES (w.id, trim(_name), lower(trim(_email)), nullif(left(trim(coalesce(_phone,'')),30),''), _session_start)
  RETURNING room_token INTO tok;
  RETURN tok;
END $$;
GRANT EXECUTE ON FUNCTION public.register_webinar(text,text,text,text,timestamptz) TO anon, authenticated;