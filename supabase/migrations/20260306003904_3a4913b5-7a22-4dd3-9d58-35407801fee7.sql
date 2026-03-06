-- Remove members, posts, reactions, and comments for communities being deleted
DELETE FROM post_reactions WHERE post_id IN (
  SELECT id FROM community_posts WHERE community_id IN (
    SELECT id FROM communities WHERE slug NOT IN ('sacred-greeks', 'focusos-providers', 'focused-leaders')
  )
);

DELETE FROM post_comments WHERE post_id IN (
  SELECT id FROM community_posts WHERE community_id IN (
    SELECT id FROM communities WHERE slug NOT IN ('sacred-greeks', 'focusos-providers', 'focused-leaders')
  )
);

DELETE FROM community_posts WHERE community_id IN (
  SELECT id FROM communities WHERE slug NOT IN ('sacred-greeks', 'focusos-providers', 'focused-leaders')
);

DELETE FROM community_members WHERE community_id IN (
  SELECT id FROM communities WHERE slug NOT IN ('sacred-greeks', 'focusos-providers', 'focused-leaders')
);

DELETE FROM communities WHERE slug NOT IN ('sacred-greeks', 'focusos-providers', 'focused-leaders');