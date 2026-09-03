DROP POLICY IF EXISTS "Authenticated users can view forum threads" ON public.forum_threads;
CREATE POLICY "Members read forum threads"
ON public.forum_threads FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.community_members cm
    WHERE cm.community_id = forum_threads.community_id AND cm.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);

DROP POLICY IF EXISTS "Authenticated users can view forum replies" ON public.forum_replies;
CREATE POLICY "Members read forum replies"
ON public.forum_replies FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.forum_threads t
    JOIN public.community_members cm ON cm.community_id = t.community_id
    WHERE t.id = forum_replies.thread_id AND cm.user_id = auth.uid()
  )
  OR public.has_role(auth.uid(), 'admin'::app_role)
);