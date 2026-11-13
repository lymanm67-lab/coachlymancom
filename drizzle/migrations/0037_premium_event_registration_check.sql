-- Direct sign-ups from the browser are allowed only for free, published events.
-- Premium events go through the event-register function, which checks the paid membership.
CREATE OR REPLACE FUNCTION public.is_free_published_event(_event_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.events e
    WHERE e.id = _event_id AND e.is_published = true AND e.tier = 'free'
  )
$$;
REVOKE ALL ON FUNCTION public.is_free_published_event(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_free_published_event(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Users register for events" ON public.event_registrations;
CREATE POLICY "Users register for free events" ON public.event_registrations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND public.is_free_published_event(event_id));

DROP POLICY IF EXISTS "Users cancel own registrations" ON public.event_registrations;
CREATE POLICY "Users cancel own registrations" ON public.event_registrations
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND (status = 'cancelled' OR public.is_free_published_event(event_id))
  );