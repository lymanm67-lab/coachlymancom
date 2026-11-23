-- Visitors and owners see vote answers for tallies, never the voter's browser code (participant_id), which could be used to overwrite someone else's vote.
REVOKE SELECT ON public.live_poll_votes FROM anon, authenticated;
GRANT SELECT (id, poll_id, answer, created_at) ON public.live_poll_votes TO anon, authenticated;
GRANT INSERT ON public.live_poll_votes TO anon, authenticated;
GRANT ALL ON public.live_poll_votes TO service_role;