CREATE OR REPLACE FUNCTION public.guard_consulting_application_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF public.has_role(auth.uid(), 'admin') THEN
    RETURN NEW;
  END IF;
  NEW.status := 'new';
  NEW.notes := NULL;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guard_consulting_application_insert ON public.consulting_applications;
CREATE TRIGGER guard_consulting_application_insert
BEFORE INSERT ON public.consulting_applications
FOR EACH ROW EXECUTE FUNCTION public.guard_consulting_application_insert();