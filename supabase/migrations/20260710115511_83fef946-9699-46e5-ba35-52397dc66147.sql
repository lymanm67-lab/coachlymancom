
-- community_members: restrict SELECT to same-community members + admin
DROP POLICY IF EXISTS "Members read community members" ON public.community_members;
CREATE POLICY "Members read same community"
  ON public.community_members FOR SELECT
  USING (
    has_role(auth.uid(), 'admin'::app_role)
    OR EXISTS (
      SELECT 1 FROM public.community_members cm2
      WHERE cm2.community_id = community_members.community_id
        AND cm2.user_id = auth.uid()
    )
  );

-- post_comments: require author to be a member of the post's community
DROP POLICY IF EXISTS "Members comment on posts" ON public.post_comments;
CREATE POLICY "Members comment on posts"
  ON public.post_comments FOR INSERT
  WITH CHECK (
    auth.uid() = author_id
    AND EXISTS (
      SELECT 1
      FROM public.community_posts cp
      JOIN public.community_members cm ON cm.community_id = cp.community_id
      WHERE cp.id = post_comments.post_id
        AND cm.user_id = auth.uid()
    )
  );

-- profiles: restrict SELECT to self, admins, and co-community members
DROP POLICY IF EXISTS "Users read any profile" ON public.profiles;
CREATE POLICY "Users read own or co-community profile"
  ON public.profiles FOR SELECT
  USING (
    auth.uid() = user_id
    OR has_role(auth.uid(), 'admin'::app_role)
    OR EXISTS (
      SELECT 1
      FROM public.community_members cm_self
      JOIN public.community_members cm_other
        ON cm_other.community_id = cm_self.community_id
      WHERE cm_self.user_id = auth.uid()
        AND cm_other.user_id = profiles.user_id
    )
  );
