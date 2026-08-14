DROP POLICY IF EXISTS "Public reads approved testimonials" ON public.testimonial_submissions;
REVOKE SELECT ON public.testimonial_submissions FROM anon;

CREATE OR REPLACE VIEW public.public_testimonials
WITH (security_invoker = false)
AS
SELECT
  id,
  name,
  role,
  service_type,
  rating,
  testimonial,
  photo_url,
  video_url,
  is_featured,
  source,
  created_at
FROM public.testimonial_submissions
WHERE is_approved = true;

REVOKE ALL ON public.public_testimonials FROM PUBLIC;
GRANT SELECT ON public.public_testimonials TO anon, authenticated;
GRANT ALL ON public.public_testimonials TO service_role;