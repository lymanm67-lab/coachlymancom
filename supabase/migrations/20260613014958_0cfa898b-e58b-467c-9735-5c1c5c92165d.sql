ALTER TABLE public.iwill_episodes ADD COLUMN IF NOT EXISTS jellypod_embed_url TEXT;

INSERT INTO public.iwill_episodes (slug, episode_number, title, description, status, published_at, jellypod_embed_url)
VALUES (
  'episode-1-welcome',
  1,
  'From I Can''t to I Will: The Launch',
  'The debut episode of From I Can''t to I Will with Dr. Lyman A. Montgomery. Break the limits, change your mindset, and create your future.',
  'published',
  now(),
  'https://from-i-cant-to-i-will-dh8h18.jellypod.com/embed?episode=da583101-5057-460c-a29a-26ac96e89763&theme=slate'
)
ON CONFLICT (slug) DO UPDATE SET
  jellypod_embed_url = EXCLUDED.jellypod_embed_url,
  status = 'published',
  episode_number = EXCLUDED.episode_number,
  title = EXCLUDED.title,
  description = EXCLUDED.description;