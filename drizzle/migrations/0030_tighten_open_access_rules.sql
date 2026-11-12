-- Helpers (private schema, boolean only)
CREATE OR REPLACE FUNCTION private.flipbook_is_published(_flipbook_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.flipbooks WHERE id = _flipbook_id AND published = true) $$;

CREATE OR REPLACE FUNCTION private.gift_shop_subscriber_exists(_subscriber_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.gift_shop_subscribers WHERE id = _subscriber_id) $$;

CREATE OR REPLACE FUNCTION private.is_affiliate(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.affiliates WHERE user_id = _user_id) $$;

REVOKE ALL ON FUNCTION private.flipbook_is_published(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.gift_shop_subscriber_exists(uuid) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_affiliate(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.flipbook_is_published(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.gift_shop_subscriber_exists(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_affiliate(uuid) TO authenticated;

-- Podcast settings: admins only; public page gets safe fields via function
DROP POLICY IF EXISTS "Anyone can read podcast settings" ON public.podcast_settings;
CREATE POLICY "Admins can read podcast settings" ON public.podcast_settings
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.get_public_podcast_settings()
RETURNS TABLE(title text, description text, author text, cover_url text, site_url text,
  spotify_show_url text, apple_show_url text, youtube_channel_url text, default_riverside_studio_url text,
  recording_day_of_week smallint, recording_start_time time, recording_end_time time, recording_timezone text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT title, description, author, cover_url, site_url, spotify_show_url, apple_show_url, youtube_channel_url,
  default_riverside_studio_url, recording_day_of_week, recording_start_time, recording_end_time, recording_timezone
  FROM public.podcast_settings WHERE id = 1 $$;
REVOKE ALL ON FUNCTION public.get_public_podcast_settings() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_podcast_settings() TO anon, authenticated;

-- Tracking tables written only by server functions: remove open insert rules
DROP POLICY IF EXISTS "Allow public insert on email_opens" ON public.email_opens;
DROP POLICY IF EXISTS "Allow public insert on email_clicks" ON public.email_clicks;
DROP POLICY IF EXISTS "Allow public insert on email_unsubscribes" ON public.email_unsubscribes;
DROP POLICY IF EXISTS "Public insert clicks" ON public.affiliate_clicks;
DROP POLICY IF EXISTS "anyone can submit clarity score" ON public.clarity_scores;

-- Public forms/trackers: validate what gets written
ALTER POLICY "Anyone inserts ab_test_events" ON public.ab_test_events WITH CHECK (
  event_type IN ('impression','conversion')
  AND variant ~ '^[A-Za-z0-9_-]{1,40}$'
  AND length(visitor_id) BETWEEN 1 AND 200);

ALTER POLICY "Anyone inserts engagements" ON public.content_engagements WITH CHECK (
  length(visitor_id) BETWEEN 1 AND 200
  AND length(content_type) BETWEEN 1 AND 50
  AND length(content_id) BETWEEN 1 AND 500
  AND length(engagement_type) BETWEEN 1 AND 50
  AND (content_title IS NULL OR length(content_title) <= 500)
  AND (content_category IS NULL OR length(content_category) <= 200)
  AND (email IS NULL OR (length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'))
  AND coalesce(duration_seconds, 0) BETWEEN 0 AND 86400
  AND (metadata_json IS NULL OR pg_column_size(metadata_json) <= 10000));

ALTER POLICY "Anyone can submit EBN contact info" ON public.ebn_member_contacts WITH CHECK (
  length(btrim(first_name)) BETWEEN 1 AND 80
  AND length(btrim(last_name)) BETWEEN 1 AND 80
  AND length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  AND (cell_phone IS NULL OR (length(cell_phone) <= 30 AND cell_phone ~ '^[0-9+().[:space:]-]*$'))
  AND (sms_opt_in = false OR cell_phone IS NOT NULL)
  AND (city IS NULL OR length(city) <= 100)
  AND (grad_year IS NULL OR length(grad_year) <= 10)
  AND (notes IS NULL OR length(notes) <= 1000)
  AND location_segment IN ('local','out_of_state'));

ALTER POLICY "Anyone can log a conversion" ON public.landing_conversions WITH CHECK (
  length(page_slug) BETWEEN 1 AND 200
  AND length(destination_url) BETWEEN 1 AND 2000
  AND length(event_type) BETWEEN 1 AND 50
  AND (referrer IS NULL OR length(referrer) <= 2000)
  AND (user_agent IS NULL OR length(user_agent) <= 1000)
  AND (session_id IS NULL OR length(session_id) <= 100));

ALTER POLICY "Anyone can insert gift claims" ON public.gift_claims WITH CHECK (
  length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  AND length(gift_name) BETWEEN 1 AND 300
  AND length(gift_link) BETWEEN 1 AND 2000
  AND length(pillar) BETWEEN 1 AND 50
  AND (source IS NULL OR length(source) <= 50));

ALTER POLICY "Anyone can insert gift claims" ON public.gift_shop_claims WITH CHECK (
  private.gift_shop_subscriber_exists(subscriber_id)
  AND length(gift_id) BETWEEN 1 AND 100
  AND (gift_title IS NULL OR length(gift_title) <= 300)
  AND (category IS NULL OR length(category) <= 100));

ALTER POLICY "Anyone can record a view" ON public.flipbook_views WITH CHECK (
  private.flipbook_is_published(flipbook_id)
  AND pages_viewed BETWEEN 1 AND 10000
  AND max_page BETWEEN 1 AND 10000
  AND (user_agent IS NULL OR length(user_agent) <= 500)
  AND (referrer IS NULL OR length(referrer) <= 500));

ALTER POLICY "Anyone can submit enterprise leads" ON public.enterprise_leads WITH CHECK (
  length(btrim(company_name)) BETWEEN 1 AND 200
  AND length(btrim(contact_name)) BETWEEN 1 AND 200
  AND length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
  AND (phone IS NULL OR length(phone) <= 50)
  AND (team_size IS NULL OR length(team_size) <= 50)
  AND (plan_interest IS NULL OR length(plan_interest) <= 100)
  AND (message IS NULL OR length(message) <= 10000));

ALTER POLICY "Anyone can submit a T-BAR survey" ON public.ebn_tbar_surveys WITH CHECK (
  length(connection) BETWEEN 1 AND 200 AND length(attended) BETWEEN 1 AND 200
  AND length(daytime) BETWEEN 1 AND 200 AND length(greek) BETWEEN 1 AND 200
  AND length(party) BETWEEN 1 AND 200 AND length(lodging) BETWEEN 1 AND 200
  AND length(basic_view) BETWEEN 1 AND 200 AND length(all_access_view) BETWEEN 1 AND 200
  AND length(vip_view) BETWEEN 1 AND 200 AND length(payment_plan) BETWEEN 1 AND 200
  AND (recognition IS NULL OR length(recognition) <= 200)
  AND coalesce(array_length(memorable, 1), 0) <= 20
  AND (change_note IS NULL OR length(change_note) <= 1000)
  AND (name IS NULL OR length(name) <= 100)
  AND (email IS NULL OR (length(email) <= 255 AND email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'))
  AND (phone IS NULL OR length(phone) <= 30));

-- Affiliate program rules: active rows for affiliates only (admins keep full access)
ALTER POLICY "Authenticated read commission rates" ON public.affiliate_commission_rates
  USING (is_active = true AND private.is_affiliate(auth.uid()));
ALTER POLICY "Affiliates can view tier rules" ON public.affiliate_tier_rules
  USING (is_active = true AND private.is_affiliate(auth.uid()));

-- Availability: only active hosts with a published booking link
ALTER POLICY "Public can read availability rules" ON public.availability_rules
  USING (private.scheduling_host_is_public(host_id));