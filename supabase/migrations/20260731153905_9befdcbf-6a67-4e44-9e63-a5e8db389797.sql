-- 1. podcast_shows: remove fully public read, add safe public view
DROP POLICY IF EXISTS "Anyone can view shows" ON public.podcast_shows;

CREATE OR REPLACE VIEW public.podcast_shows_public
WITH (security_invoker = false) AS
SELECT id, slug, title, description, cover_url, link, language, category,
       author, explicit, created_at, updated_at
FROM public.podcast_shows;

GRANT SELECT ON public.podcast_shows_public TO anon, authenticated;

-- 2. scheduling_hosts: remove public read of token columns, add safe public view
DROP POLICY IF EXISTS "Public can view active hosts" ON public.scheduling_hosts;

CREATE OR REPLACE VIEW public.scheduling_hosts_public
WITH (security_invoker = false) AS
SELECT id, slug, display_name, bio, avatar_url, timezone, active
FROM public.scheduling_hosts
WHERE active = true;

GRANT SELECT ON public.scheduling_hosts_public TO anon, authenticated;
