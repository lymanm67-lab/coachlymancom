-- P3: PodcastOS Studio team collaboration
CREATE TABLE public.pos_collaborators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.pos_projects(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  user_id UUID REFERENCES auth.users ON DELETE SET NULL,
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('editor','viewer')),
  invited_by UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX pos_collaborators_unique ON public.pos_collaborators(project_id, lower(email));
CREATE INDEX pos_collaborators_user_idx ON public.pos_collaborators(user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pos_collaborators TO authenticated;
GRANT ALL ON public.pos_collaborators TO service_role;
ALTER TABLE public.pos_collaborators ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER pos_collaborators_updated BEFORE UPDATE ON public.pos_collaborators
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Helpers
CREATE OR REPLACE FUNCTION public.pos_is_project_owner(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.pos_projects p WHERE p.id = _project_id AND p.user_id = auth.uid())
$$;

CREATE OR REPLACE FUNCTION public.pos_project_role(_project_id UUID)
RETURNS TEXT LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT CASE
    WHEN EXISTS (SELECT 1 FROM public.pos_projects p WHERE p.id = _project_id AND p.user_id = auth.uid()) THEN 'owner'
    ELSE (
      SELECT c.role FROM public.pos_collaborators c
      WHERE c.project_id = _project_id
        AND c.accepted_at IS NOT NULL
        AND (c.user_id = auth.uid() OR lower(c.email) = lower(coalesce(auth.jwt() ->> 'email','')))
      ORDER BY CASE c.role WHEN 'editor' THEN 0 ELSE 1 END
      LIMIT 1
    )
  END
$$;

-- Owners and accepted editors get full access everywhere pos_owns_project is used.
CREATE OR REPLACE FUNCTION public.pos_owns_project(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.pos_project_role(_project_id) IN ('owner','editor')
$$;

CREATE OR REPLACE FUNCTION public.pos_can_view_project(_project_id UUID)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.pos_project_role(_project_id) IN ('owner','editor','viewer')
$$;

REVOKE ALL ON FUNCTION public.pos_is_project_owner(UUID) FROM anon, public;
REVOKE ALL ON FUNCTION public.pos_project_role(UUID) FROM anon, public;
REVOKE ALL ON FUNCTION public.pos_can_view_project(UUID) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.pos_is_project_owner(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pos_project_role(UUID) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pos_can_view_project(UUID) TO authenticated, service_role;

-- Collaborator row policies: owner manages, collaborator sees own row
CREATE POLICY "owner manages collaborators" ON public.pos_collaborators FOR ALL TO authenticated
  USING (public.pos_is_project_owner(project_id)) WITH CHECK (public.pos_is_project_owner(project_id) AND invited_by = auth.uid());
CREATE POLICY "collaborator reads own invite" ON public.pos_collaborators FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));
CREATE POLICY "collaborator accepts own invite" ON public.pos_collaborators FOR UPDATE TO authenticated
  USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')))
  WITH CHECK (lower(email) = lower(coalesce(auth.jwt() ->> 'email','')));

-- Shared project visibility for collaborators (editors and viewers)
CREATE POLICY "shared projects readable" ON public.pos_projects FOR SELECT TO authenticated
  USING (public.pos_can_view_project(id));
CREATE POLICY "shared projects editable" ON public.pos_projects FOR UPDATE TO authenticated
  USING (public.pos_owns_project(id)) WITH CHECK (public.pos_owns_project(id));

CREATE POLICY "shared speakers readable" ON public.pos_speakers FOR SELECT TO authenticated
  USING (public.pos_can_view_project(project_id));
CREATE POLICY "shared segments readable" ON public.pos_transcript_segments FOR SELECT TO authenticated
  USING (public.pos_can_view_project(project_id));
CREATE POLICY "shared content readable" ON public.pos_generated_content FOR SELECT TO authenticated
  USING (public.pos_can_view_project(project_id));
CREATE POLICY "shared exports readable" ON public.pos_exports FOR SELECT TO authenticated
  USING (public.pos_can_view_project(project_id));

-- Accept any pending invites that match the signed-in email
CREATE OR REPLACE FUNCTION public.pos_accept_invites()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _email TEXT := lower(coalesce(auth.jwt() ->> 'email',''));
  _count INTEGER := 0;
BEGIN
  IF auth.uid() IS NULL OR _email = '' THEN RETURN 0; END IF;
  UPDATE public.pos_collaborators
     SET user_id = auth.uid(), accepted_at = coalesce(accepted_at, now())
   WHERE lower(email) = _email AND (user_id IS DISTINCT FROM auth.uid() OR accepted_at IS NULL);
  GET DIAGNOSTICS _count = ROW_COUNT;
  RETURN _count;
END;
$$;
REVOKE ALL ON FUNCTION public.pos_accept_invites() FROM anon, public;
GRANT EXECUTE ON FUNCTION public.pos_accept_invites() TO authenticated;