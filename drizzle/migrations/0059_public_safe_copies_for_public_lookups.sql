-- 1) Podcast public settings copy
CREATE TABLE public.podcast_public_settings (
  id integer PRIMARY KEY,
  title text, description text, author text, cover_url text, site_url text,
  spotify_show_url text, apple_show_url text, youtube_channel_url text,
  default_riverside_studio_url text, recording_day_of_week smallint,
  recording_start_time time, recording_end_time time, recording_timezone text
);
GRANT SELECT ON public.podcast_public_settings TO anon, authenticated;
GRANT ALL ON public.podcast_public_settings TO service_role;
ALTER TABLE public.podcast_public_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read public podcast settings" ON public.podcast_public_settings FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.sync_podcast_public_settings()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.podcast_public_settings WHERE id = OLD.id;
    RETURN OLD;
  END IF;
  INSERT INTO public.podcast_public_settings (id, title, description, author, cover_url, site_url, spotify_show_url, apple_show_url, youtube_channel_url, default_riverside_studio_url, recording_day_of_week, recording_start_time, recording_end_time, recording_timezone)
  VALUES (NEW.id, NEW.title, NEW.description, NEW.author, NEW.cover_url, NEW.site_url, NEW.spotify_show_url, NEW.apple_show_url, NEW.youtube_channel_url, NEW.default_riverside_studio_url, NEW.recording_day_of_week, NEW.recording_start_time, NEW.recording_end_time, NEW.recording_timezone)
  ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description, author = EXCLUDED.author, cover_url = EXCLUDED.cover_url, site_url = EXCLUDED.site_url, spotify_show_url = EXCLUDED.spotify_show_url, apple_show_url = EXCLUDED.apple_show_url, youtube_channel_url = EXCLUDED.youtube_channel_url, default_riverside_studio_url = EXCLUDED.default_riverside_studio_url, recording_day_of_week = EXCLUDED.recording_day_of_week, recording_start_time = EXCLUDED.recording_start_time, recording_end_time = EXCLUDED.recording_end_time, recording_timezone = EXCLUDED.recording_timezone;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.sync_podcast_public_settings() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER podcast_settings_public_sync AFTER INSERT OR UPDATE OR DELETE ON public.podcast_settings
FOR EACH ROW EXECUTE FUNCTION public.sync_podcast_public_settings();

INSERT INTO public.podcast_public_settings (id, title, description, author, cover_url, site_url, spotify_show_url, apple_show_url, youtube_channel_url, default_riverside_studio_url, recording_day_of_week, recording_start_time, recording_end_time, recording_timezone)
SELECT id, title, description, author, cover_url, site_url, spotify_show_url, apple_show_url, youtube_channel_url, default_riverside_studio_url, recording_day_of_week, recording_start_time, recording_end_time, recording_timezone FROM public.podcast_settings
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.get_public_podcast_settings()
 RETURNS TABLE(title text, description text, author text, cover_url text, site_url text, spotify_show_url text, apple_show_url text, youtube_channel_url text, default_riverside_studio_url text, recording_day_of_week smallint, recording_start_time time without time zone, recording_end_time time without time zone, recording_timezone text)
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO 'public'
AS $function$ SELECT title, description, author, cover_url, site_url, spotify_show_url, apple_show_url, youtube_channel_url,
  default_riverside_studio_url, recording_day_of_week, recording_start_time, recording_end_time, recording_timezone
  FROM public.podcast_public_settings WHERE id = 1 $function$;

-- 2) Approved T-BAR committee members copy (name, committee, role only)
CREATE TABLE public.ebn_tbar_public_members (
  signup_id uuid PRIMARY KEY,
  name text,
  committee text,
  role text NOT NULL DEFAULT 'member',
  reviewed_at timestamptz,
  created_at timestamptz
);
GRANT SELECT ON public.ebn_tbar_public_members TO anon, authenticated;
GRANT ALL ON public.ebn_tbar_public_members TO service_role;
ALTER TABLE public.ebn_tbar_public_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read approved committee names" ON public.ebn_tbar_public_members FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.sync_ebn_tbar_public_members()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.ebn_tbar_public_members WHERE signup_id = OLD.id;
    RETURN OLD;
  END IF;
  IF NEW.event_key = 'tbar-committee' AND NEW.review_status = 'approved' THEN
    INSERT INTO public.ebn_tbar_public_members (signup_id, name, committee, role, reviewed_at, created_at)
    VALUES (NEW.id, NEW.name, NEW.committee, coalesce(NEW.approved_role, 'member'), NEW.reviewed_at, NEW.created_at)
    ON CONFLICT (signup_id) DO UPDATE SET name = EXCLUDED.name, committee = EXCLUDED.committee, role = EXCLUDED.role, reviewed_at = EXCLUDED.reviewed_at, created_at = EXCLUDED.created_at;
  ELSE
    DELETE FROM public.ebn_tbar_public_members WHERE signup_id = NEW.id;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.sync_ebn_tbar_public_members() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ebn_volunteer_signups_public_members_sync AFTER INSERT OR UPDATE OR DELETE ON public.ebn_volunteer_signups
FOR EACH ROW EXECUTE FUNCTION public.sync_ebn_tbar_public_members();

INSERT INTO public.ebn_tbar_public_members (signup_id, name, committee, role, reviewed_at, created_at)
SELECT id, name, committee, coalesce(approved_role, 'member'), reviewed_at, created_at FROM public.ebn_volunteer_signups
WHERE event_key = 'tbar-committee' AND review_status = 'approved'
ON CONFLICT (signup_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.ebn_tbar_approved_members()
 RETURNS TABLE(name text, committee text, role text)
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO 'public'
AS $function$
  SELECT m.name, m.committee, m.role FROM public.ebn_tbar_public_members m
  ORDER BY m.reviewed_at NULLS LAST, m.created_at
$function$;

-- 3) Survey question 3 comments copy (text only, emails/phones blanked)
CREATE TABLE public.ebn_tbar_public_comments (
  survey_id uuid PRIMARY KEY,
  comment text NOT NULL,
  created_at timestamptz
);
GRANT SELECT ON public.ebn_tbar_public_comments TO anon, authenticated;
GRANT ALL ON public.ebn_tbar_public_comments TO service_role;
ALTER TABLE public.ebn_tbar_public_comments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read cleaned survey comments" ON public.ebn_tbar_public_comments FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.ebn_tbar_redact_comment(_t text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  select regexp_replace(
           regexp_replace(trim(_t), '[[:alnum:]._%+-]+@[[:alnum:].-]+\.[[:alpha:]]{2,}', '[email removed]', 'g'),
           '(\+?1[ .-]?)?\(?[0-9]{3}\)?[ .-]?[0-9]{3}[ .-]?[0-9]{4}', '[phone removed]', 'g')
$$;

CREATE OR REPLACE FUNCTION public.sync_ebn_tbar_public_comments()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.ebn_tbar_public_comments WHERE survey_id = OLD.id;
    RETURN OLD;
  END IF;
  IF NEW.change_note IS NOT NULL AND length(trim(NEW.change_note)) > 0 THEN
    INSERT INTO public.ebn_tbar_public_comments (survey_id, comment, created_at)
    VALUES (NEW.id, public.ebn_tbar_redact_comment(NEW.change_note), NEW.created_at)
    ON CONFLICT (survey_id) DO UPDATE SET comment = EXCLUDED.comment, created_at = EXCLUDED.created_at;
  ELSE
    DELETE FROM public.ebn_tbar_public_comments WHERE survey_id = NEW.id;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.sync_ebn_tbar_public_comments() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER ebn_tbar_surveys_public_comments_sync AFTER INSERT OR UPDATE OR DELETE ON public.ebn_tbar_surveys
FOR EACH ROW EXECUTE FUNCTION public.sync_ebn_tbar_public_comments();

INSERT INTO public.ebn_tbar_public_comments (survey_id, comment, created_at)
SELECT id, public.ebn_tbar_redact_comment(change_note), created_at FROM public.ebn_tbar_surveys
WHERE change_note IS NOT NULL AND length(trim(change_note)) > 0
ON CONFLICT (survey_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.ebn_tbar_change_comments()
 RETURNS SETOF text
 LANGUAGE sql STABLE SECURITY INVOKER SET search_path TO 'public'
AS $function$
  -- Question 3 "what would you change" text only: no names, emails or phone numbers.
  select comment from public.ebn_tbar_public_comments
  order by created_at desc
  limit 2000
$function$;