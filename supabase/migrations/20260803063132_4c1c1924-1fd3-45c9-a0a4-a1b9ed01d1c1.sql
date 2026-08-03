-- 1) Creatify assets: owner-only reads
DROP POLICY IF EXISTS "Creatify assets are publicly readable" ON storage.objects;
CREATE POLICY "Creatify assets readable by owner"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'creatify-assets'
  AND (
    (auth.uid())::text = (storage.foldername(name))[1]
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
);

-- 2) Flipbook files: only files of published flipbooks (admins see all)
DROP POLICY IF EXISTS "Flipbook files are publicly readable" ON storage.objects;
CREATE POLICY "Published flipbook files are readable"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (
  bucket_id = 'flipbooks'
  AND (
    EXISTS (
      SELECT 1 FROM public.flipbooks f
      WHERE f.published = true
        AND f.slug = (storage.foldername(name))[1]
    )
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  )
);

-- 3) Profiles: own/admin only on the base table
DROP POLICY IF EXISTS "Users read own or co-community profile" ON public.profiles;
CREATE POLICY "Users read own profile"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- Limited directory view for co-community members
CREATE OR REPLACE VIEW public.member_directory
WITH (security_invoker = false) AS
SELECT p.user_id, p.display_name, p.avatar_url, p.primary_pathway
FROM public.profiles p
WHERE p.user_id = auth.uid()
   OR EXISTS (
     SELECT 1
     FROM public.community_members cm_self
     JOIN public.community_members cm_other
       ON cm_other.community_id = cm_self.community_id
     WHERE cm_self.user_id = auth.uid()
       AND cm_other.user_id = p.user_id
   );

REVOKE ALL ON public.member_directory FROM anon;
GRANT SELECT ON public.member_directory TO authenticated;