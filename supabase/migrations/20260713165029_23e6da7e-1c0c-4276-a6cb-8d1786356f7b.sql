
-- 1. Remove email-match SELECT policy on affiliate_applications (email is spoofable, PII risk)
DROP POLICY IF EXISTS "Applicants can view own application" ON public.affiliate_applications;

-- 2. Add email format validation to gift_shop_subscribers INSERT
DROP POLICY IF EXISTS "Anyone can subscribe to gift shop" ON public.gift_shop_subscribers;
CREATE POLICY "Anyone can subscribe to gift shop"
ON public.gift_shop_subscribers
FOR INSERT
WITH CHECK (
  email IS NOT NULL
  AND length(email) <= 255
  AND email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
);

-- 3. Restrict quick_send_views INSERT to real video_ids
CREATE POLICY "Insert views only for existing videos"
ON public.quick_send_views
FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.quick_send_videos v WHERE v.id = quick_send_views.video_id)
);
