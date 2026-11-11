ALTER TABLE public.ebn_invitations ADD COLUMN IF NOT EXISTS invited_by_name text;

UPDATE public.ebn_invitations i
SET invited_by_name = COALESCE(
  (SELECT r.full_name FROM public.ebn_member_roles r WHERE r.user_id = i.invited_by),
  (SELECT p.display_name FROM public.profiles p WHERE p.user_id = i.invited_by),
  (SELECT 'Dr. Lyman Montgomery' WHERE EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = i.invited_by AND ur.role = 'admin')),
  'the Akron-Canton chapter'
)
WHERE i.invited_by_name IS NULL;