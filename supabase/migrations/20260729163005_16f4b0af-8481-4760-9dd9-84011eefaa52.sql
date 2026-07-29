CREATE TABLE IF NOT EXISTS public.book_preorders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  format text NOT NULL DEFAULT 'paperback',
  note text,
  source text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT INSERT ON public.book_preorders TO anon, authenticated;
GRANT SELECT ON public.book_preorders TO authenticated;
GRANT ALL ON public.book_preorders TO service_role;

ALTER TABLE public.book_preorders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can reserve a copy"
ON public.book_preorders FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(full_name) BETWEEN 1 AND 120
  AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND quantity BETWEEN 1 AND 500
  AND (note IS NULL OR char_length(note) <= 1000)
);

CREATE POLICY "Admins can view preorders"
ON public.book_preorders FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));