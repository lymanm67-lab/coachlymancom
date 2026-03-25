DROP POLICY IF EXISTS "Public view shared proposals" ON public.proposals;
CREATE POLICY "Public view shared proposals"
  ON public.proposals FOR SELECT
  TO anon
  USING (true);