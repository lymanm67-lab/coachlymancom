UPDATE public.scheduling_hosts
SET
  slug = 'coach-lyman',
  display_name = 'Dr. Lyman Montgomery',
  bio = 'Executive coach, author, and founder of Coach Lyman. I help entrepreneurs, founders, and faith-driven leaders gain clarity, scale with confidence, and build profitable, purpose-led businesses. Book a session below and let''s map your next move.',
  avatar_url = 'https://www.coachlyman.com/dr-lyman-headshot.webp',
  timezone = COALESCE(NULLIF(timezone, ''), 'America/New_York'),
  active = true,
  updated_at = now()
WHERE user_id = 'd258f5c1-4913-4a8f-a4d9-67eec80b9c14';