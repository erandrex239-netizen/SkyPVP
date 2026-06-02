DROP POLICY IF EXISTS news_select_published ON public.news;

CREATE POLICY news_select_public_published
ON public.news
FOR SELECT
TO anon
USING (published);

CREATE POLICY news_select_authenticated
ON public.news
FOR SELECT
TO authenticated
USING (published OR public.is_staff(auth.uid()));

REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user() TO service_role;