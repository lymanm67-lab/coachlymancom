DROP POLICY IF EXISTS "Public view shared sections" ON public.proposal_sections;
CREATE POLICY "Public view shared sections"
  ON public.proposal_sections FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "Public view shared line_items" ON public.proposal_line_items;
CREATE POLICY "Public view shared line_items"
  ON public.proposal_line_items FOR SELECT
  TO anon
  USING (true);