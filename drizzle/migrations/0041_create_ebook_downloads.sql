CREATE TABLE public.ebook_downloads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255 AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text CHECK (phone IS NULL OR char_length(phone) BETWEEN 7 AND 30),
  ebook text NOT NULL DEFAULT 'i-cant-to-i-will-six-chapter-guide' CHECK (char_length(ebook) <= 100),
  source_page text CHECK (source_page IS NULL OR char_length(source_page) <= 200),
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.ebook_downloads TO anon, authenticated;
GRANT SELECT ON public.ebook_downloads TO authenticated;
GRANT ALL ON public.ebook_downloads TO service_role;

ALTER TABLE public.ebook_downloads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Visitors can add a guide sign-up"
ON public.ebook_downloads FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Admins can read guide sign-ups"
ON public.ebook_downloads FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX ebook_downloads_created_at_idx ON public.ebook_downloads (created_at DESC);