-- SAFE COMPENSATING ROLLBACK PROPOSAL ONLY. DO NOT APPLY AUTOMATICALLY.
--
-- This proposal disables externally callable ADMIN-00 capabilities without
-- deleting audit evidence, role assignments, permissions, or schema objects.
-- It intentionally does not restore broad grants and does not remove the
-- last-super-admin protection trigger. Review current Remote ACLs and data
-- before any manually approved rollback.

begin;

revoke execute on function public.bootstrap_super_admin(uuid, text)
  from public, anon, authenticated, service_role;
revoke execute on function public.get_current_admin_context()
  from public, anon, authenticated;
revoke execute on function public.has_admin_permission(text)
  from public, anon, authenticated;

revoke all on table public.permissions from public, anon, authenticated;
revoke all on table public.role_permissions from public, anon, authenticated;
revoke all on table public.admin_audit_logs from public, anon, authenticated;

-- Deliberately retained:
--   * admin_audit_logs and all audit evidence
--   * roles, permissions, mappings, and assignments for forensic recovery
--   * private audit writer and last-super-admin protection
--   * every RLS setting and restrictive ACL
-- No DROP, DELETE, or broad privilege restoration is performed.

commit;

