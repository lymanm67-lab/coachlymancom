CREATE TABLE public.ebn_tbar_surveys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  connection text NOT NULL,
  attended text NOT NULL,
  memorable text[] NOT NULL DEFAULT '{}',
  change_note text,
  daytime text NOT NULL,
  greek text NOT NULL,
  party text NOT NULL,
  lodging text NOT NULL,
  basic_view text NOT NULL,
  all_access_view text NOT NULL,
  vip_view text NOT NULL,
  payment_plan text NOT NULL,
  name text,
  email text,
  phone text,
  volunteer boolean NOT NULL DEFAULT false,
  sponsor boolean NOT NULL DEFAULT false,
  CONSTRAINT ebn_tbar_surveys_lengths CHECK (
    char_length(connection) <= 80 AND char_length(attended) <= 80 AND char_length(daytime) <= 80
    AND char_length(greek) <= 80 AND char_length(party) <= 80 AND char_length(lodging) <= 80
    AND char_length(basic_view) <= 40 AND char_length(all_access_view) <= 40 AND char_length(vip_view) <= 40
    AND char_length(payment_plan) <= 80
    AND coalesce(char_length(change_note), 0) <= 500
    AND coalesce(char_length(name), 0) <= 100
    AND coalesce(char_length(email), 0) <= 255
    AND coalesce(char_length(phone), 0) <= 30
    AND coalesce(array_length(memorable, 1), 0) <= 2
  ),
  CONSTRAINT ebn_tbar_surveys_contact CHECK ((NOT volunteer AND NOT sponsor) OR (email IS NOT NULL AND email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'))
);

GRANT INSERT ON public.ebn_tbar_surveys TO anon;
GRANT SELECT, INSERT, DELETE ON public.ebn_tbar_surveys TO authenticated;
GRANT ALL ON public.ebn_tbar_surveys TO service_role;

ALTER TABLE public.ebn_tbar_surveys ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit a T-BAR survey"
ON public.ebn_tbar_surveys FOR INSERT TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Hub editors can read T-BAR surveys"
ON public.ebn_tbar_surveys FOR SELECT TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 3);

CREATE POLICY "Webmasters can delete T-BAR surveys"
ON public.ebn_tbar_surveys FOR DELETE TO authenticated
USING (public.ebn_level_rank(auth.uid()) >= 5);

CREATE INDEX ebn_tbar_surveys_created_idx ON public.ebn_tbar_surveys (created_at DESC);