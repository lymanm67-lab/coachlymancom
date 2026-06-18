
REVOKE SELECT (google_refresh_token, outlook_refresh_token) ON public.scheduling_hosts FROM anon, authenticated;
REVOKE SELECT (access_token, refresh_token, page_access_token) ON public.social_connections FROM anon, authenticated;
