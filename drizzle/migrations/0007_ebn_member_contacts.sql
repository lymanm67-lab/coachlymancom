CREATE TABLE public.ebn_member_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  cell_phone text,
  sms_opt_in boolean NOT NULL DEFAULT false,
  city text,
  grad_year text,
  location_segment text NOT NULL DEFAULT 'local',
  t_bar_committee boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT ebn_mc_lengths CHECK (
    char_length(first_name) BETWEEN 1 AND 80 AND char_length(last_name) BETWEEN 1 AND 80
    AND char_length(email) BETWEEN 3 AND 255 AND coalesce(char_length(cell_phone),0) <= 30
    AND coalesce(char_length(city),0) <= 100 AND coalesce(char_length(grad_year),0) <= 10
    AND coalesce(char_length(notes),0) <= 1000
    AND location_segment IN ('local','out_of_state')
    AND (sms_opt_in = false OR cell_phone IS NOT NULL)
  )
);
GRANT INSERT ON public.ebn_member_contacts TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.ebn_member_contacts TO authenticated;
GRANT ALL ON public.ebn_member_contacts TO service_role;
ALTER TABLE public.ebn_member_contacts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit EBN contact info" ON public.ebn_member_contacts FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins view EBN contacts" ON public.ebn_member_contacts FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update EBN contacts" ON public.ebn_member_contacts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete EBN contacts" ON public.ebn_member_contacts FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));