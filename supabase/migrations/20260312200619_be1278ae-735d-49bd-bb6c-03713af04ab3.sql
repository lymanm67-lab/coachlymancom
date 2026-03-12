WITH numbered AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY published_at DESC, created_at DESC) - 1 AS rn
  FROM blog_posts
  WHERE status = 'published'
)
UPDATE blog_posts
SET published_at = ('2026-03-12'::date - (n.rn || ' days')::interval) + interval '9 hours' + (n.rn % 8) * interval '1 hour',
    updated_at = now()
FROM numbered n
WHERE blog_posts.id = n.id;