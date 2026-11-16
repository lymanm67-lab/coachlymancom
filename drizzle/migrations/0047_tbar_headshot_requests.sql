CREATE TABLE public.ebn_tbar_headshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL UNIQUE,
  token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  sent_stage smallint NOT NULL DEFAULT 0,
  last_sent_at timestamptz,
  photo_path text,
  received_at timestamptz,
  approved boolean NOT NULL DEFAULT false,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.ebn_tbar_headshots TO authenticated;
GRANT ALL ON public.ebn_tbar_headshots TO service_role;
ALTER TABLE public.ebn_tbar_headshots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Approvers read headshot requests" ON public.ebn_tbar_headshots
  FOR SELECT TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 4);
CREATE POLICY "Approvers update headshot requests" ON public.ebn_tbar_headshots
  FOR UPDATE TO authenticated USING (public.ebn_level_rank(auth.uid()) >= 4) WITH CHECK (public.ebn_level_rank(auth.uid()) >= 4);

INSERT INTO public.ebn_tbar_headshots (name, email) VALUES
 ('Lynnette Henderson','lynnettehenderson@gmail.com'),
 ('Natalie M. James','hvelveteen@aol.com'),
 ('Dr. Jannie Wimbush-White','jdwimbush@gmail.com'),
 ('Courtney Cannon Scott','courtanderic14@gmail.com'),
 ('Andre Rudolph','tatooboom@yahoo.com'),
 ('Nia Posey','nia.posey@gmail.com'),
 ('Norman Tidmore','normantidmore@yahoo.com'),
 ('Sherman Lee','slee_1906@yahoo.com'),
 ('Thomas Jeremiah Teague Jr.','tteague1906@gmail.com'),
 ('Cameron Proctor','cameronproctor559@gmail.com'),
 ('Derrick Holifield','derrick.c.holifield@gmail.com'),
 ('Karen Goggins','linndiloo@yahoo.com'),
 ('Bose Maposa','bosemaposa@gmail.com'),
 ('Raylyn Trice','raylyntrice@gmail.com'),
 ('Angela Elizabeth Taylor','angliztaylor@gmail.com'),
 ('Lexus Davis','lexus.davis91@gmail.com'),
 ('Cherrelle Turner','cherrelle1908@gmail.com'),
 ('Michael Price','procesource@gmail.com'),
 ('Greg Moore','gregmoore151@gmail.com'),
 ('Shannon Ashford','sashford07@gmail.com'),
 ('Brittany McNeal','brittanydmcneal@gmail.com'),
 ('Monica Neal','jazzjere@yahoo.com'),
 ('Tia Jameson','t_quintessential@yahoo.com'),
 ('Paula Newman','pt_newman@hotmail.com'),
 ('Earl Hopkins','hopkinsearl97@gmail.com'),
 ('Raedelle Cole-Pope','dapopes1@gmail.com');