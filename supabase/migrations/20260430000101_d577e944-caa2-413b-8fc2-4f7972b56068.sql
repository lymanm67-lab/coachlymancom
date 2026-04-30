
-- Server-side aggregator for the Broadcast Analytics dashboard.
-- Computes per-campaign stats, daily timeseries, top links, and recent opens
-- without pulling raw event rows to the client. Safe for any window size.

CREATE OR REPLACE FUNCTION public.get_broadcast_analytics(
  p_from timestamptz,
  p_to   timestamptz
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  -- Admin-only: reuse existing role check
  IF NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'forbidden';
  END IF;

  WITH
  camps AS (
    SELECT id, name, subject, status, sent_at, created_at,
           COALESCE(total_sent, 0)   AS total_sent,
           COALESCE(total_opens, 0)  AS total_opens_stored,
           COALESCE(total_clicks, 0) AS total_clicks_stored,
           COALESCE(total_failed, 0) AS total_failed
    FROM broadcast_campaigns
    ORDER BY created_at DESC
    LIMIT 100
  ),
  opens_agg AS (
    SELECT campaign_id,
           COUNT(*)                 AS open_events,
           COUNT(DISTINCT email)    AS unique_opens
    FROM email_opens
    WHERE opened_at >= p_from AND opened_at <= p_to
    GROUP BY campaign_id
  ),
  clicks_agg AS (
    SELECT campaign_id,
           COUNT(*)                 AS click_events,
           COUNT(DISTINCT email)    AS unique_clicks
    FROM email_clicks
    WHERE clicked_at >= p_from AND clicked_at <= p_to
    GROUP BY campaign_id
  ),
  bounces_agg AS (
    SELECT campaign_id, COUNT(*) AS bounced
    FROM broadcast_sends
    WHERE status IN ('bounced','failed','complained')
    GROUP BY campaign_id
  ),
  per_campaign AS (
    SELECT
      c.id, c.name, c.subject, c.status, c.sent_at,
      c.total_sent,
      COALESCE(o.unique_opens,  c.total_opens_stored)  AS unique_opens,
      COALESCE(k.unique_clicks, c.total_clicks_stored) AS unique_clicks,
      COALESCE(o.open_events, 0)  AS open_events,
      COALESCE(k.click_events,0)  AS click_events,
      COALESCE(b.bounced, c.total_failed) AS bounced
    FROM camps c
    LEFT JOIN opens_agg  o ON o.campaign_id = c.id
    LEFT JOIN clicks_agg k ON k.campaign_id = c.id
    LEFT JOIN bounces_agg b ON b.campaign_id = c.id
  ),
  campaigns_json AS (
    SELECT jsonb_agg(
      jsonb_build_object(
        'id', id, 'name', name, 'subject', subject, 'status', status,
        'sent_at', sent_at,
        'total_sent', total_sent,
        'total_opens', unique_opens,
        'total_clicks', unique_clicks,
        'total_bounced', bounced,
        'open_events', open_events,
        'click_events', click_events
      ) ORDER BY sent_at DESC NULLS LAST
    ) AS arr
    FROM per_campaign
  ),
  totals AS (
    SELECT
      SUM(total_sent)     AS total_sent,
      SUM(unique_opens)   AS total_opens,
      SUM(unique_clicks)  AS total_clicks,
      SUM(bounced)        AS total_bounced
    FROM per_campaign
  ),
  unsubs AS (
    SELECT COUNT(*) AS c FROM email_unsubscribes
    WHERE unsubscribed_at >= p_from AND unsubscribed_at <= p_to
  ),
  ts AS (
    SELECT day::date AS day,
           COALESCE(o.opens, 0)  AS opens,
           COALESCE(k.clicks, 0) AS clicks
    FROM (
      SELECT date_trunc('day', opened_at)::date AS day, COUNT(*) AS opens
      FROM email_opens WHERE opened_at >= p_from AND opened_at <= p_to
      GROUP BY 1
    ) o
    FULL OUTER JOIN (
      SELECT date_trunc('day', clicked_at)::date AS day, COUNT(*) AS clicks
      FROM email_clicks WHERE clicked_at >= p_from AND clicked_at <= p_to
      GROUP BY 1
    ) k USING (day)
  ),
  ts_json AS (
    SELECT jsonb_agg(jsonb_build_object('date', day, 'opens', opens, 'clicks', clicks) ORDER BY day) AS arr
    FROM ts
  ),
  links AS (
    SELECT url, COUNT(*) AS clicks
    FROM email_clicks
    WHERE clicked_at >= p_from AND clicked_at <= p_to AND url IS NOT NULL
    GROUP BY url
    ORDER BY clicks DESC
    LIMIT 10
  ),
  links_json AS (
    SELECT jsonb_agg(jsonb_build_object('url', url, 'clicks', clicks)) AS arr FROM links
  ),
  recent AS (
    SELECT email, opened_at, user_agent
    FROM email_opens
    WHERE opened_at >= p_from AND opened_at <= p_to
    ORDER BY opened_at DESC
    LIMIT 25
  ),
  recent_json AS (
    SELECT jsonb_agg(jsonb_build_object('email', email, 'opened_at', opened_at, 'user_agent', user_agent)) AS arr FROM recent
  )
  SELECT jsonb_build_object(
    'campaigns', COALESCE((SELECT arr FROM campaigns_json), '[]'::jsonb),
    'totals',    COALESCE((SELECT row_to_json(totals)::jsonb FROM totals), '{}'::jsonb),
    'unsubscribes', (SELECT c FROM unsubs),
    'time_series',  COALESCE((SELECT arr FROM ts_json), '[]'::jsonb),
    'top_links',    COALESCE((SELECT arr FROM links_json), '[]'::jsonb),
    'recent_opens', COALESCE((SELECT arr FROM recent_json), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_broadcast_analytics(timestamptz, timestamptz) TO authenticated;

-- Helpful indexes (no-ops if they already exist)
CREATE INDEX IF NOT EXISTS idx_email_opens_campaign_opened_at  ON public.email_opens (campaign_id, opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_clicks_campaign_clicked_at ON public.email_clicks (campaign_id, clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_opens_opened_at  ON public.email_opens (opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_clicks_clicked_at ON public.email_clicks (clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_broadcast_sends_campaign_status ON public.broadcast_sends (campaign_id, status);
