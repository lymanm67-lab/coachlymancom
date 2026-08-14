REVOKE ALL ON FUNCTION public.pos_owns_project(UUID) FROM anon, public;
GRANT EXECUTE ON FUNCTION public.pos_owns_project(UUID) TO authenticated, service_role;