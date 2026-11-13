DROP POLICY IF EXISTS "Anyone reads published course modules" ON public.course_modules;

CREATE POLICY "Anyone reads free or preview course modules"
ON public.course_modules
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.courses c
    WHERE c.id = course_modules.course_id
      AND c.is_published = true
      AND (c.tier = 'free' OR course_modules.is_preview = true)
  )
);

-- Lesson outline (no video links) for every published course, so locked lessons can still be listed.
CREATE OR REPLACE FUNCTION public.get_course_outline(_course_ids uuid[])
RETURNS TABLE(id uuid, course_id uuid, title text, description text, duration_minutes integer, sort_order integer, is_preview boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT m.id, m.course_id, m.title, m.description, m.duration_minutes, m.sort_order, m.is_preview
  FROM public.course_modules m
  JOIN public.courses c ON c.id = m.course_id
  WHERE c.is_published = true AND m.course_id = ANY(_course_ids)
  ORDER BY m.course_id, m.sort_order
$$;

REVOKE ALL ON FUNCTION public.get_course_outline(uuid[]) FROM public;
GRANT EXECUTE ON FUNCTION public.get_course_outline(uuid[]) TO anon, authenticated, service_role;