CREATE TABLE public.ebn_directory_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  display_name text NOT NULL DEFAULT '',
  grad_year integer,
  major text,
  industry text,
  employer text,
  job_title text,
  city text,
  bio text,
  linkedin_url text,
  contact_email text,
  open_to_mentor boolean NOT NULL DEFAULT false,
  seeking_mentor boolean NOT NULL DEFAULT false,
  visible boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ebn_directory_profiles TO authenticated;
GRANT ALL ON public.ebn_directory_profiles TO service_role;
ALTER TABLE public.ebn_directory_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own directory profile" ON public.ebn_directory_profiles FOR ALL TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid() AND public.ebn_level_rank(auth.uid()) >= 1);
CREATE POLICY "Members see visible profiles" ON public.ebn_directory_profiles FOR SELECT TO authenticated
  USING (visible AND public.ebn_level_rank(auth.uid()) >= 1);
CREATE TRIGGER ebn_directory_profiles_updated BEFORE UPDATE ON public.ebn_directory_profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();