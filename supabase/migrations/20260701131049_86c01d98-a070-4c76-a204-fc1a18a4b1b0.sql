DROP POLICY IF EXISTS "Public signup" ON public.affiliates;
CREATE POLICY "Authenticated users create own affiliate row"
  ON public.affiliates FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());