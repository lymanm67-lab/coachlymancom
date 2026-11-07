CREATE TABLE public.ebn_invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  name text,
  invite_type text NOT NULL CHECK (invite_type IN ('tbar', 'meetings')),
  note text,
  invited_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX ebn_invitations_email_type_uq ON public.ebn_invitations (lower(email), invite_type);
GRANT SELECT ON public.ebn_invitations TO authenticated;
GRANT ALL ON public.ebn_invitations TO service_role;
ALTER TABLE public.ebn_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approvers see invitations" ON public.ebn_invitations
  FOR SELECT TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 4);