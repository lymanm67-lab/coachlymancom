
-- Fix duplicate image: photo-1499750310107 (used by 3 Personal Growth posts, keep one, replace two)
-- Keep on: aef7df64 (Holistic Personal Growth)
-- Replace on: 692d028d (Unlocking Full Potential)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60' WHERE id = '692d028d-d784-424f-812b-1d7189355e66';
-- Replace on: 80548b7f (Unlocking Personal Growth with Mission-Driven Leadership)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=60' WHERE id = '80548b7f-738b-4e7d-bd43-105e79fef902';

-- Fix duplicate image: photo-1493836512294 (used by 3 Personal Growth posts, keep one, replace two)
-- Keep on: d1d0cb61 (Mastering Faith-Based Personal Development)
-- Replace on: 70600537 (Unlocking Your Potential: Strategies)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&auto=format&fit=crop&q=60' WHERE id = '70600537-a5a8-4b77-9e16-532f80b805cb';
-- Replace on: 969e15ae (Unlocking Personal Growth Strategies)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=60' WHERE id = '969e15ae-1dbd-455a-8b78-0582b5db9e68';

-- Fix duplicate image: photo-1586281380349 (used by 3 Compliance posts, keep one, replace two)
-- Keep on: 70c7b44f (DODD Compliance Strategies for Growing)
-- Replace on: d1adfe97 (Mastering DODD Compliance Systems for Agency Growth)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&auto=format&fit=crop&q=60' WHERE id = 'd1adfe97-c7d3-4fd2-95e0-17bf599cb44c';
-- Replace on: 3cb9093d (Mastering DODD Compliance Systems for Agency Scale)
UPDATE blog_posts SET image_url = 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&auto=format&fit=crop&q=60' WHERE id = '3cb9093d-e9b4-482b-98f7-a6ed1801f036';
