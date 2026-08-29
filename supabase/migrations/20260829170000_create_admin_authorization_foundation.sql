-- ADMIN-00: least-privilege administrator authorization foundation.
-- This migration does not assign any administrator role to an existing user.

create schema if not exists private;
revoke all on schema private from public;
revoke all on schema private from anon, authenticated;

insert into public.roles (code, name, description, system_role)
values
  ('super_admin', 'Super Administrator', 'Explicitly bootstrapped platform owner.', true),
  ('finance_admin', 'Finance Administrator', 'Payments, settlements, and tax administrator.', true),
  ('content_admin', 'Content Administrator', 'Content, moderation, and data administrator.', true),
  ('support_admin', 'Support Administrator', 'Member support administrator.', true),
  ('security_admin', 'Security Administrator', 'Security and audit administrator.', true)
on conflict (code) do nothing;

create table if not exists public.permissions (
  code text primary key,
  description text not null,
  risk_level text not null default 'low'
    check (risk_level in ('low', 'medium', 'high', 'critical')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  check (code ~ '^[a-z][a-z0-9_.]*$')
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_code text not null references public.permissions(code) on delete restrict,
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id) on delete set null,
  primary key (role_id, permission_code)
);

insert into public.permissions (code, description, risk_level)
values
  ('admin.access', 'Access the administrator application.', 'high'),
  ('members.read', 'Read member administration records.', 'medium'),
  ('members.manage', 'Manage member account state.', 'high'),
  ('roles.manage', 'Assign and revoke administrator roles.', 'critical'),
  ('content.moderate', 'Moderate user and service content.', 'high'),
  ('data.read', 'Read DATA pipeline administration records.', 'medium'),
  ('data.manage', 'Manage DATA pipeline state.', 'high'),
  ('legal.manage', 'Manage legal documents and consent versions.', 'high'),
  ('security.read', 'Read security events and administrator audit logs.', 'high'),
  ('security.manage', 'Manage security controls and response state.', 'critical'),
  ('finance.read', 'Read payment, settlement, and tax records.', 'high'),
  ('finance.manage', 'Manage payment, settlement, and tax state.', 'critical'),
  ('settings.manage', 'Manage service-wide settings.', 'critical')
on conflict (code) do nothing;

insert into public.role_permissions (role_id, permission_code)
select role_row.id, mapping.permission_code
from public.roles as role_row
join (
  values
    ('super_admin', 'admin.access'),
    ('super_admin', 'members.read'),
    ('super_admin', 'members.manage'),
    ('super_admin', 'roles.manage'),
    ('super_admin', 'content.moderate'),
    ('super_admin', 'data.read'),
    ('super_admin', 'data.manage'),
    ('super_admin', 'legal.manage'),
    ('super_admin', 'security.read'),
    ('super_admin', 'security.manage'),
    ('super_admin', 'finance.read'),
    ('super_admin', 'finance.manage'),
    ('super_admin', 'settings.manage'),
    ('admin', 'admin.access'),
    ('admin', 'members.read'),
    ('admin', 'members.manage'),
    ('admin', 'content.moderate'),
    ('admin', 'data.read'),
    ('admin', 'data.manage'),
    ('admin', 'legal.manage'),
    ('admin', 'security.read'),
    ('admin', 'finance.read'),
    ('admin', 'settings.manage'),
    ('finance_admin', 'admin.access'),
    ('finance_admin', 'members.read'),
    ('finance_admin', 'finance.read'),
    ('finance_admin', 'finance.manage'),
    ('content_admin', 'admin.access'),
    ('content_admin', 'content.moderate'),
    ('content_admin', 'data.read'),
    ('content_admin', 'data.manage'),
    ('content_admin', 'legal.manage'),
    ('support_admin', 'admin.access'),
    ('support_admin', 'members.read'),
    ('support_admin', 'members.manage'),
    ('security_admin', 'admin.access'),
    ('security_admin', 'members.read'),
    ('security_admin', 'security.read'),
    ('security_admin', 'security.manage')
) as mapping(role_code, permission_code)
  on mapping.role_code = role_row.code
on conflict (role_id, permission_code) do nothing;

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role text not null check (length(actor_role) between 1 and 64),
  action text not null check (action ~ '^[a-z][a-z0-9_.-]{1,127}$'),
  resource_type text not null check (resource_type ~ '^[a-z][a-z0-9_.-]{1,63}$'),
  resource_id text check (resource_id is null or length(resource_id) <= 256),
  target_user_id uuid references auth.users(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb
    check (jsonb_typeof(metadata) = 'object')
    check (octet_length(metadata::text) <= 16384),
  ip_address_hash text check (ip_address_hash is null or length(ip_address_hash) <= 128),
  user_agent text check (user_agent is null or length(user_agent) <= 512),
  request_id uuid,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_actor_created_idx
  on public.admin_audit_logs (actor_user_id, created_at desc);
create index if not exists admin_audit_logs_target_created_idx
  on public.admin_audit_logs (target_user_id, created_at desc)
  where target_user_id is not null;
create index if not exists admin_audit_logs_resource_created_idx
  on public.admin_audit_logs (resource_type, resource_id, created_at desc);

alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.admin_audit_logs enable row level security;

revoke all on table public.permissions from public, anon, authenticated;
revoke all on table public.role_permissions from public, anon, authenticated;
revoke all on table public.admin_audit_logs from public, anon, authenticated;

create or replace function public.has_admin_permission(permission_code_value text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles as profile
    join public.user_roles as user_role
      on user_role.user_id = profile.id
     and user_role.status = 'active'
    join public.roles as role_row
      on role_row.id = user_role.role_id
    join public.role_permissions as role_permission
      on role_permission.role_id = role_row.id
    join public.permissions as permission_row
      on permission_row.code = role_permission.permission_code
     and permission_row.is_active
    where profile.id = (select auth.uid())
      and profile.account_status = 'active'
      and permission_row.code = permission_code_value
  );
$$;

alter function public.has_admin_permission(text) owner to postgres;
revoke all on function public.has_admin_permission(text) from public, anon;
grant execute on function public.has_admin_permission(text) to authenticated;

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
  join public.roles as role_row
    on role_row.id = user_role.role_id
  join public.role_permissions as role_permission
    on role_permission.role_id = role_row.id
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

create policy admin_audit_logs_security_read
on public.admin_audit_logs
for select
to authenticated
using (public.has_admin_permission('security.read'));

grant select (
  id, actor_user_id, actor_role, action, resource_type, resource_id,
  target_user_id, metadata, ip_address_hash, user_agent, request_id, created_at
) on public.admin_audit_logs to authenticated;

create or replace function private.write_admin_audit_event(
  actor_user_id_value uuid,
  actor_role_value text,
  action_value text,
  resource_type_value text,
  resource_id_value text default null,
  target_user_id_value uuid default null,
  metadata_value jsonb default '{}'::jsonb,
  ip_address_hash_value text default null,
  user_agent_value text default null,
  request_id_value uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  audit_id uuid;
  normalized_metadata jsonb := coalesce(metadata_value, '{}'::jsonb);
begin
  if jsonb_typeof(normalized_metadata) <> 'object' then
    raise exception 'Audit metadata must be a JSON object.';
  end if;

  if normalized_metadata ?| array[
    'password', 'password_hash', 'access_token', 'refresh_token', 'token',
    'secret', 'api_key', 'service_role_key', 'private_key'
  ] then
    raise exception 'Audit metadata contains a prohibited sensitive key.';
  end if;

  insert into public.admin_audit_logs (
    actor_user_id, actor_role, action, resource_type, resource_id,
    target_user_id, metadata, ip_address_hash, user_agent, request_id
  ) values (
    actor_user_id_value, actor_role_value, action_value, resource_type_value,
    resource_id_value, target_user_id_value, normalized_metadata,
    ip_address_hash_value, user_agent_value, request_id_value
  )
  returning id into audit_id;

  return audit_id;
end;
$$;

alter function private.write_admin_audit_event(uuid, text, text, text, text, uuid, jsonb, text, text, uuid)
  owner to postgres;
revoke all on function private.write_admin_audit_event(uuid, text, text, text, text, uuid, jsonb, text, text, uuid)
  from public, anon, authenticated;

create or replace function private.protect_last_super_admin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  super_admin_role_id uuid;
  active_super_admin_count bigint;
  removes_active_assignment boolean;
begin
  select id into super_admin_role_id
  from public.roles
  where code = 'super_admin';

  if super_admin_role_id is null or old.role_id <> super_admin_role_id or old.status <> 'active' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  removes_active_assignment := tg_op = 'DELETE'
    or new.role_id <> old.role_id
    or new.status <> 'active';

  if not removes_active_assignment then
    return new;
  end if;

  select count(*) into active_super_admin_count
  from public.user_roles
  where role_id = super_admin_role_id
    and status = 'active';

  if active_super_admin_count <= 1 then
    raise exception 'The last active super administrator cannot be removed or revoked.';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

alter function private.protect_last_super_admin() owner to postgres;
revoke all on function private.protect_last_super_admin() from public, anon, authenticated;

drop trigger if exists protect_last_super_admin_assignment on public.user_roles;
create trigger protect_last_super_admin_assignment
before update or delete on public.user_roles
for each row execute function private.protect_last_super_admin();

create or replace function public.bootstrap_super_admin(
  target_user_id uuid,
  approval_reference text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  super_admin_role_id uuid;
  target_status text;
begin
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('bizaito.super_admin.bootstrap', 0)
  );

  if approval_reference is null
     or approval_reference !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{2,127}$' then
    raise exception 'A non-sensitive approval reference is required.';
  end if;

  select id into super_admin_role_id
  from public.roles
  where code = 'super_admin';

  if super_admin_role_id is null then
    raise exception 'The super_admin role is not configured.';
  end if;

  if exists (
    select 1 from public.user_roles
    where role_id = super_admin_role_id and status = 'active'
  ) then
    raise exception 'Bootstrap is closed because an active super administrator exists.';
  end if;

  select account_status into target_status
  from public.profiles
  where id = target_user_id;

  if target_status is distinct from 'active' then
    raise exception 'The bootstrap target must have an active profile.';
  end if;

  insert into public.user_roles (user_id, role_id, assigned_by, status)
  values (target_user_id, super_admin_role_id, null, 'active')
  on conflict (user_id, role_id) do update
    set status = 'active', assigned_at = now(), assigned_by = null;

  perform private.write_admin_audit_event(
    null,
    'bootstrap',
    'admin.super_admin.bootstrap',
    'user_role',
    target_user_id::text,
    target_user_id,
    jsonb_build_object('approval_reference', approval_reference)
  );
end;
$$;

alter function public.bootstrap_super_admin(uuid, text) owner to postgres;
revoke all on function public.bootstrap_super_admin(uuid, text) from public, anon, authenticated;
grant execute on function public.bootstrap_super_admin(uuid, text) to service_role;

