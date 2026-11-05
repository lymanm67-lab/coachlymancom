CREATE TYPE public.ebn_level AS ENUM ('viewer','contributor','editor','approver','webmaster');

CREATE TABLE public.ebn_member_roles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  level public.ebn_level NOT NULL DEFAULT 'viewer',
  invited_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ebn_member_roles TO authenticated;
GRANT ALL ON public.ebn_member_roles TO service_role;
ALTER TABLE public.ebn_member_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.ebn_level_rank(_uid uuid)
RETURNS int LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN public.has_role(_uid, 'admin') THEN 5
    ELSE COALESCE((SELECT CASE level WHEN 'viewer' THEN 1 WHEN 'contributor' THEN 2 WHEN 'editor' THEN 3 WHEN 'approver' THEN 4 WHEN 'webmaster' THEN 5 END
                   FROM public.ebn_member_roles WHERE user_id = _uid), 0)
  END
$$;

CREATE OR REPLACE FUNCTION public.ebn_my_level()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE public.ebn_level_rank(auth.uid()) WHEN 1 THEN 'viewer' WHEN 2 THEN 'contributor' WHEN 3 THEN 'editor' WHEN 4 THEN 'approver' WHEN 5 THEN 'webmaster' ELSE NULL END
$$;
GRANT EXECUTE ON FUNCTION public.ebn_my_level() TO authenticated;

CREATE POLICY "Members see own role, approvers see all" ON public.ebn_member_roles
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.ebn_level_rank(auth.uid()) >= 4);

CREATE TABLE public.ebn_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('photo','report','event','edit')),
  title text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  file_paths text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  share_with_members boolean NOT NULL DEFAULT false,
  reviewer_id uuid,
  review_note text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.ebn_submissions TO authenticated;
GRANT ALL ON public.ebn_submissions TO service_role;
ALTER TABLE public.ebn_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Own, approver, or shared reports" ON public.ebn_submissions
  FOR SELECT TO authenticated USING (
    user_id = auth.uid()
    OR public.ebn_level_rank(auth.uid()) >= 4
    OR (kind = 'report' AND status = 'approved' AND share_with_members AND public.ebn_level_rank(auth.uid()) >= 1)
  );
CREATE POLICY "Contributors submit pending items" ON public.ebn_submissions
  FOR INSERT TO authenticated WITH CHECK (
    user_id = auth.uid() AND status = 'pending' AND reviewer_id IS NULL AND share_with_members = false
    AND public.ebn_level_rank(auth.uid()) >= (CASE WHEN kind = 'edit' THEN 3 ELSE 2 END)
  );

-- Storage: members upload into their own folder; reading stays server-side for approvers.
CREATE POLICY "EBN contributors upload submission photos" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'ebn-media' AND (storage.foldername(name))[1] = 'submissions'
    AND (storage.foldername(name))[2] = auth.uid()::text AND public.ebn_level_rank(auth.uid()) >= 2
  );
CREATE POLICY "EBN contributors upload reports" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (
    bucket_id = 'ebn-reports' AND (storage.foldername(name))[1] = auth.uid()::text AND public.ebn_level_rank(auth.uid()) >= 2
  );
CREATE POLICY "EBN members read own reports" ON storage.objects
  FOR SELECT TO authenticated USING (
    bucket_id = 'ebn-reports' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.has_role(auth.uid(), 'admin'))
  );