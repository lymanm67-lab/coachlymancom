REVOKE SELECT (refresh_token) ON public.host_google_accounts FROM anon, authenticated;
REVOKE SELECT (refresh_token) ON public.host_outlook_accounts FROM anon, authenticated;
REVOKE SELECT (access_token, refresh_token, page_access_token) ON public.social_connections FROM anon, authenticated;