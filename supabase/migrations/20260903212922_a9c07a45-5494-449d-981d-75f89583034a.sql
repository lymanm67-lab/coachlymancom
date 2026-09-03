DROP POLICY IF EXISTS "Read reactions" ON public.post_reactions;

CREATE POLICY "Members read reactions"
ON public.post_reactions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.community_posts p
    JOIN public.community_members cm
      ON cm.community_id = p.community_id
     AND cm.user_id = auth.uid()
    WHERE p.id = post_reactions.post_id
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);