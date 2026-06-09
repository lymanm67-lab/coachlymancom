
DROP POLICY IF EXISTS "Hosts manage their own google accounts" ON public.host_google_accounts;
CREATE POLICY "Hosts view their own google accounts" ON public.host_google_accounts FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts insert their own google accounts" ON public.host_google_accounts FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts update their own google accounts" ON public.host_google_accounts FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts delete their own google accounts" ON public.host_google_accounts FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_google_accounts.host_id AND h.user_id = auth.uid()));

REVOKE SELECT, UPDATE ON public.host_google_accounts FROM authenticated, anon;
GRANT SELECT (id, host_id, google_email, calendar_id, is_primary, connected_at, created_at) ON public.host_google_accounts TO authenticated;
GRANT UPDATE (is_primary, google_email, calendar_id) ON public.host_google_accounts TO authenticated;

DROP POLICY IF EXISTS "Hosts manage their own outlook accounts" ON public.host_outlook_accounts;
CREATE POLICY "Hosts view their own outlook accounts" ON public.host_outlook_accounts FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts insert their own outlook accounts" ON public.host_outlook_accounts FOR INSERT TO authenticated
WITH CHECK (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts update their own outlook accounts" ON public.host_outlook_accounts FOR UPDATE TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()))
WITH CHECK (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()));
CREATE POLICY "Hosts delete their own outlook accounts" ON public.host_outlook_accounts FOR DELETE TO authenticated
USING (EXISTS (SELECT 1 FROM public.scheduling_hosts h WHERE h.id = host_outlook_accounts.host_id AND h.user_id = auth.uid()));

REVOKE SELECT, UPDATE ON public.host_outlook_accounts FROM authenticated, anon;
GRANT SELECT (id, host_id, outlook_email, calendar_id, is_primary, connected_at, created_at) ON public.host_outlook_accounts TO authenticated;
GRANT UPDATE (is_primary, outlook_email, calendar_id) ON public.host_outlook_accounts TO authenticated;

DROP POLICY IF EXISTS "Authenticated view payments" ON public.promissory_payments;
CREATE POLICY "Owners and admins view payments" ON public.promissory_payments FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.promissory_notes pn
  WHERE pn.id = promissory_payments.note_id
    AND (pn.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role))
));
