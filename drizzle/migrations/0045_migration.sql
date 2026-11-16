DROP POLICY IF EXISTS "Visitors can add a guide sign-up" ON public.ebook_downloads;
CREATE POLICY "Visitors can add a valid guide sign-up"
ON public.ebook_downloads
FOR INSERT
TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 100
  AND length(email) <= 255
  AND email = lower(btrim(email))
  AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND (phone IS NULL OR phone ~ '^[+()0-9 .-]{7,30}$')
  AND ebook = 'i-cant-to-i-will-six-chapter-guide'
  AND (source_page IS NULL OR (length(source_page) <= 200 AND source_page LIKE '/%'))
);