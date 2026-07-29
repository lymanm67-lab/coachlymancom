-- audit_log: prevent forging actor identity
DROP POLICY IF EXISTS "Insert audit" ON public.audit_log;
CREATE POLICY "Users insert own audit entries"
ON public.audit_log FOR INSERT TO authenticated
WITH CHECK (actor_id = auth.uid());

-- escalations: must reference a worker_run owned by the caller (admins exempt)
DROP POLICY IF EXISTS "Insert escalations" ON public.escalations;
CREATE POLICY "Insert escalations for own runs"
ON public.escalations FOR INSERT TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  OR EXISTS (
    SELECT 1 FROM public.worker_runs wr
    WHERE wr.id = worker_run_id AND wr.user_id = auth.uid()
  )
);

-- worker_runs: block ownership reassignment on update
DROP POLICY IF EXISTS "Update runs" ON public.worker_runs;
CREATE POLICY "Update runs"
ON public.worker_runs FOR UPDATE TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));