
CREATE TABLE IF NOT EXISTS public.seo_keyword_clusters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pillar text NOT NULL,
  primary_keyword text NOT NULL UNIQUE,
  supporting_keywords text[] NOT NULL DEFAULT '{}',
  geo_modifier text,
  intent text NOT NULL DEFAULT 'commercial',
  target_url text,
  content_angle text,
  active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 5,
  last_used_at timestamptz,
  use_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.seo_keyword_clusters TO authenticated;
GRANT ALL ON public.seo_keyword_clusters TO service_role;
ALTER TABLE public.seo_keyword_clusters ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins manage keyword clusters" ON public.seo_keyword_clusters
  FOR ALL USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE TRIGGER update_seo_keyword_clusters_updated_at BEFORE UPDATE ON public.seo_keyword_clusters
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

INSERT INTO public.seo_keyword_clusters (pillar, primary_keyword, supporting_keywords, geo_modifier, intent, target_url, content_angle, priority) VALUES
('coaching', 'executive coach', ARRAY['executive coaching services','ceo coach','leadership coach for executives','one on one executive coaching'], NULL, 'commercial', '/l/executive-coaching', 'Position Dr. Lyman as an executive coach for CEOs and agency founders; funnel to /strategy-call.', 10),
('compliance', 'DODD compliance consultant', ARRAY['dodd compliance ohio','developmental disability compliance','dodd provider audit','dodd survey preparation'], 'Ohio', 'commercial', '/l/dodd-compliance', 'Speak directly to DODD service providers in Ohio; emphasize audit prep and survey readiness.', 10),
('faith', 'faith-based leadership coach', ARRAY['christian executive coach','christian business coach','faith driven leadership','christian leadership coaching'], NULL, 'commercial', '/l/faith-based-leadership-coach', 'Faith-integrated leadership for Christian founders and executives.', 9),
('coaching', 'mindset coaching for entrepreneurs', ARRAY['mindset coach','entrepreneur mindset coaching','from I cant to I will','mindset shift coaching'], NULL, 'commercial', '/i-will-framework', 'Anchor to the I WILL Framework; convert to newsletter + strategy call.', 8),
('geo', 'executive coach Ohio', ARRAY['executive coach akron','executive coach cleveland','ohio leadership coach','business coach ohio'], 'Ohio', 'local', '/l/executive-coach-ohio', 'Local Ohio authority content; reference Akron, Cleveland, Columbus markets.', 10)
ON CONFLICT (primary_keyword) DO NOTHING;

ALTER TABLE public.backlink_targets
  ADD COLUMN IF NOT EXISTS outreach_type text NOT NULL DEFAULT 'directory',
  ADD COLUMN IF NOT EXISTS contact_email text,
  ADD COLUMN IF NOT EXISTS notes text;

ALTER TABLE public.backlink_submissions
  ADD COLUMN IF NOT EXISTS pitch_body text,
  ADD COLUMN IF NOT EXISTS outreach_date timestamptz,
  ADD COLUMN IF NOT EXISTS response_received boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS follow_up_date timestamptz,
  ADD COLUMN IF NOT EXISTS assigned_to text;

INSERT INTO public.backlink_targets (name, url, category, domain_authority, submission_url, outreach_type, notes) VALUES
('Clutch', 'https://clutch.co', 'directory', 92, 'https://clutch.co/get-listed', 'directory', 'Executive coaching / consulting listing. Free + paid tiers.'),
('G2', 'https://g2.com', 'directory', 92, 'https://sell.g2.com/sign-up', 'directory', 'Consulting services listing.'),
('Trustpilot', 'https://trustpilot.com', 'directory', 93, 'https://business.trustpilot.com', 'directory', 'Reviews + backlink from profile.'),
('BBB', 'https://bbb.org', 'directory', 90, 'https://bbb.org/get-accredited', 'directory', 'Local Akron OH BBB listing for trust + backlink.'),
('Crunchbase', 'https://crunchbase.com', 'directory', 91, 'https://crunchbase.com/add-new', 'directory', 'Company profile listing.'),
('Manta', 'https://manta.com', 'directory', 78, 'https://manta.com/claim', 'directory', 'Free Ohio small business directory.'),
('Yelp', 'https://yelp.com', 'directory', 94, 'https://biz.yelp.com', 'directory', 'Local Akron OH listing.'),
('Foursquare', 'https://foursquare.com', 'directory', 92, 'https://business.foursquare.com', 'directory', 'Local citation.'),
('Chamber of Commerce Akron', 'https://greaterakronchamber.org', 'directory', 55, 'https://greaterakronchamber.org/join', 'directory', 'Local Ohio chamber membership + backlink.'),
('Alignable', 'https://alignable.com', 'directory', 74, 'https://alignable.com/signup', 'directory', 'Small business networking directory.'),
('Featured.com', 'https://featured.com', 'haro', 62, 'https://featured.com/experts/signup', 'haro', 'Modern HARO alternative; expert quotes get backlinks.'),
('Qwoted', 'https://qwoted.com', 'haro', 58, 'https://qwoted.com/signup', 'haro', 'PR expert-source platform for journalist pitches.'),
('Help a B2B Writer', 'https://helpab2bwriter.com', 'haro', 55, 'https://helpab2bwriter.com/sources', 'haro', 'B2B journalist source pitches.'),
('SourceBottle', 'https://sourcebottle.com', 'haro', 60, 'https://sourcebottle.com/experts-signup', 'haro', 'Journalist source callouts.'),
('Terkel', 'https://terkel.io', 'haro', 55, 'https://terkel.io/experts/join', 'haro', 'Expert insights for published articles.'),
('Podmatch', 'https://podmatch.com', 'podcast', 50, 'https://podmatch.com/signup', 'podcast', 'Podcast guest matchmaking service.'),
('MatchMaker.fm', 'https://matchmaker.fm', 'podcast', 55, 'https://matchmaker.fm/signup', 'podcast', 'Podcast guest matching for coaches/authors.'),
('Podcast Guests', 'https://podcastguests.com', 'podcast', 50, 'https://podcastguests.com/join', 'podcast', 'Directory of podcast guests.'),
('Interview Valet', 'https://interviewvalet.com', 'podcast', 55, 'https://interviewvalet.com/apply', 'podcast', 'Concierge podcast booking service.'),
('Medium', 'https://medium.com', 'guest-post', 96, 'https://medium.com/new-story', 'directory', 'Republish/syndicate articles for high-DA backlink.')
ON CONFLICT DO NOTHING;
