DROP POLICY IF EXISTS "Public can view published episodes" ON public.iwill_episodes;

CREATE POLICY "Public can view published and scheduled episodes"
ON public.iwill_episodes
FOR SELECT
USING (status IN ('published','scheduled') OR has_role(auth.uid(), 'admin'::app_role));