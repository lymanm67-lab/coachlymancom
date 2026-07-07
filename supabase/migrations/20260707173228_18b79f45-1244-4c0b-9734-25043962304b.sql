
-- 1) Protect OAuth refresh_token columns: revoke table-level SELECT for authenticated and re-grant SELECT on non-sensitive columns only.
REVOKE SELECT ON public.host_google_accounts FROM authenticated;
GRANT SELECT (id, host_id, google_email, calendar_id, is_primary, connected_at, created_at) ON public.host_google_accounts TO authenticated;

REVOKE SELECT ON public.host_outlook_accounts FROM authenticated;
GRANT SELECT (id, host_id, outlook_email, calendar_id, is_primary, connected_at, created_at) ON public.host_outlook_accounts TO authenticated;

-- 2) Scope meeting_intake_responses inserts and add owner reads. No public/anon access; edge functions use service_role.
CREATE POLICY "Hosts can read intake responses for their bookings"
ON public.meeting_intake_responses
FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.scheduling_hosts h ON h.id = b.host_id
    WHERE b.id = meeting_intake_responses.booking_id
      AND h.user_id = auth.uid()
  )
);

CREATE POLICY "Hosts can insert intake responses for their bookings"
ON public.meeting_intake_responses
FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.scheduling_hosts h ON h.id = b.host_id
    WHERE b.id = meeting_intake_responses.booking_id
      AND h.user_id = auth.uid()
  )
);
