-- 1. Harden has_role: signed-in callers may only check their own roles.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
      AND (auth.uid() IS NULL OR _user_id = auth.uid())
  );
$function$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM anon;

-- 2. user_roles: role assignment is service-role only. Make that explicit.
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

DROP POLICY IF EXISTS user_roles_no_client_insert ON public.user_roles;
DROP POLICY IF EXISTS user_roles_no_client_update ON public.user_roles;
DROP POLICY IF EXISTS user_roles_no_client_delete ON public.user_roles;
CREATE POLICY user_roles_no_client_insert ON public.user_roles AS RESTRICTIVE FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY user_roles_no_client_update ON public.user_roles AS RESTRICTIVE FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY user_roles_no_client_delete ON public.user_roles AS RESTRICTIVE FOR DELETE TO anon, authenticated USING (false);

-- 3. activity_logs: audit trail is written server-side only; clients read their own.
REVOKE INSERT, UPDATE, DELETE ON public.activity_logs FROM anon, authenticated;
GRANT SELECT ON public.activity_logs TO authenticated;
GRANT ALL ON public.activity_logs TO service_role;

DROP POLICY IF EXISTS activity_logs_no_client_write ON public.activity_logs;
DROP POLICY IF EXISTS activity_logs_no_client_update ON public.activity_logs;
DROP POLICY IF EXISTS activity_logs_no_client_delete ON public.activity_logs;
CREATE POLICY activity_logs_no_client_write ON public.activity_logs AS RESTRICTIVE FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY activity_logs_no_client_update ON public.activity_logs AS RESTRICTIVE FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY activity_logs_no_client_delete ON public.activity_logs AS RESTRICTIVE FOR DELETE TO anon, authenticated USING (false);