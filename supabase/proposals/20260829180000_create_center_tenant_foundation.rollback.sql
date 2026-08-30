-- SAFE COMPENSATING ROLLBACK PROPOSAL ONLY. DO NOT APPLY AUTOMATICALLY.
-- WARNING: the CENTER-00 tables and evidence are deliberately retained.
-- This rollback revokes callable/read capabilities and restores the prior
-- ADMIN-00 context behavior. It does not DROP or DELETE tenant data and does
-- not restore broad grants. Review Remote ACLs and migration drift first.

begin;

revoke execute on function public.get_accessible_centers()
  from public, anon, authenticated;
revoke execute on function public.get_current_center_context(uuid)
  from public, anon, authenticated;
revoke execute on function public.has_center_permission(uuid, text)
  from public, anon, authenticated;
revoke execute on function public.assign_center_membership(uuid, uuid, text, text, text[])
  from public, anon, authenticated;
revoke execute on function public.set_center_membership_status(uuid, text, text)
  from public, anon, authenticated;
revoke all on function private.write_center_audit_event(uuid, text, text, uuid, uuid, jsonb)
  from public, anon, authenticated;

revoke all on table public.center_membership_permissions from public, anon, authenticated;
revoke all on table public.center_role_permissions from public, anon, authenticated;
revoke all on table public.center_memberships from public, anon, authenticated;
revoke all on table public.centers from public, anon, authenticated;

update public.permissions
set is_active = false
where code in (
  'center.read', 'center.create', 'center.update', 'center.assign_manager',
  'center.manage_staff', 'center.suspend', 'center.audit'
);

create or replace function public.get_current_admin_context()
returns table (
  user_id uuid,
  account_status text,
  role_codes text[],
  permission_codes text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profile.id,
    profile.account_status,
    array_agg(distinct role_row.code order by role_row.code),
    array_agg(distinct permission_row.code order by permission_row.code)
  from public.profiles as profile
  join public.user_roles as user_role
    on user_role.user_id = profile.id
   and user_role.status = 'active'
  join public.roles as role_row on role_row.id = user_role.role_id
  join public.role_permissions as role_permission on role_permission.role_id = role_row.id
  join public.permissions as permission_row
    on permission_row.code = role_permission.permission_code
   and permission_row.is_active
  where profile.id = (select auth.uid())
    and profile.account_status = 'active'
    and public.has_admin_permission('admin.access')
  group by profile.id, profile.account_status;
$$;

alter function public.get_current_admin_context() owner to postgres;
revoke all on function public.get_current_admin_context() from public, anon;
grant execute on function public.get_current_admin_context() to authenticated;

-- Retained for forensic recovery and a reviewed re-enable:
-- centers, memberships, scoped permission rows, restrictive RLS, protection
-- triggers, roles, permission mappings, and all audit evidence.

commit;
