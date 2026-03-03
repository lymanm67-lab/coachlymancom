
-- Drop the overly permissive SELECT policy on content_items
DROP POLICY IF EXISTS "Anyone reads content" ON public.content_items;

-- Replace with admin-only SELECT policy
CREATE POLICY "Admins read content"
ON public.content_items
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::app_role));
