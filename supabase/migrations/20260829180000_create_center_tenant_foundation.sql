-- CENTER-00: server-derived, least-privilege multi-tenant foundation.
-- No center, membership, or privileged user assignment is created here.

insert into public.roles (code, name, description, system_role)
values
  ('center_manager', 'Center Manager', 'Manages one or more explicitly assigned centers.', true),
  ('center_staff', 'Center Staff', 'Uses explicitly granted capabilities within assigned centers.', true)
on conflict (code) do nothing;

insert into public.permissions (code, description, risk_level, is_active)
values
  ('center.read', 'Read an authorized center tenant.', 'medium', true),
  ('center.create', 'Create a center tenant.', 'critical', true),
  ('center.update', 'Update an authorized center tenant.', 'high', true),
  ('center.assign_manager', 'Assign or remove center managers.', 'critical', true),
  ('center.manage_staff', 'Assign, suspend, or remove center staff.', 'high', true),
  ('center.suspend', 'Suspend an active center.', 'critical', true),
  ('center.audit', 'Read center-scoped administrative audit events.', 'high', true)
on conflict (code) do update
set is_active = true;

insert into public.role_permissions (role_id, permission_code)
select role_row.id, mapping.permission_code
from public.roles as role_row
join (
  values
    ('super_admin', 'center.read'),
    ('super_admin', 'center.create'),
    ('super_admin', 'center.update'),
    ('super_admin', 'center.assign_manager'),
    ('super_admin', 'center.manage_staff'),
    ('super_admin', 'center.suspend'),
    ('super_admin', 'center.audit')
) as mapping(role_code, permission_code)
  on mapping.role_code = role_row.code
on conflict (role_id, permission_code) do nothing;

create table public.center_role_permissions (
  center_role text not null references public.roles(code) on delete restrict,
  permission_code text not null references public.permissions(code) on delete restrict,
  primary key (center_role, permission_code),
  constraint center_role_permissions_role_check check (center_role in ('center_manager', 'center_staff')),
  constraint center_role_permissions_scope_check check (permission_code like 'center.%')
);

insert into public.center_role_permissions (center_role, permission_code)
values
  ('center_manager', 'center.read'),
  ('center_manager', 'center.update'),
  ('center_manager', 'center.manage_staff'),
  ('center_manager', 'center.audit'),
  ('center_staff', 'center.read');

create table public.centers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  slug text not null unique,
  center_type text not null,
  status text not null default 'pending',
  region text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint centers_code_check check (
    char_length(code) between 3 and 40
    and code = lower(code)
    and code ~ '^[a-z0-9][a-z0-9_-]*[a-z0-9]$'
  ),
  constraint centers_name_check check (char_length(btrim(name)) between 2 and 120),
  constraint centers_slug_check check (
    char_length(slug) between 3 and 80
    and slug = lower(slug)
    and slug ~ '^[a-z0-9][a-z0-9-]*[a-z0-9]$'
  ),
  constraint centers_type_check check (center_type in ('physical', 'digital', 'partner')),
  constraint centers_status_check check (status in ('pending', 'active', 'suspended', 'closed')),
  constraint centers_region_check check (region is null or char_length(btrim(region)) between 2 and 80),
  constraint centers_metadata_check check (
    jsonb_typeof(metadata) = 'object'
    and octet_length(metadata::text) <= 16384
    and not (metadata ?| array[
      'password', 'password_hash', 'access_token', 'refresh_token', 'token',
      'secret', 'api_key', 'service_role_key', 'private_key'
    ])
  )
);

create table public.center_memberships (
  id uuid primary key default gen_random_uuid(),
  center_id uuid not null references public.centers(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  center_role text not null,
  status text not null default 'active',
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint center_memberships_role_check check (center_role in ('center_manager', 'center_staff')),
  constraint center_memberships_status_check check (status in ('active', 'suspended', 'ended')),
  constraint center_memberships_center_user_key unique (center_id, user_id)
);

create table public.center_membership_permissions (
  membership_id uuid not null references public.center_memberships(id) on delete cascade,
  permission_code text not null references public.permissions(code) on delete restrict,
  granted_at timestamptz not null default now(),
  granted_by uuid references auth.users(id) on delete set null,
  primary key (membership_id, permission_code),
  constraint center_membership_permissions_scope_check check (permission_code like 'center.%')
);

create index centers_status_type_idx on public.centers(status, center_type);
create index center_memberships_user_active_idx
  on public.center_memberships(user_id, center_id)
  where status = 'active';
create index center_memberships_center_role_active_idx
  on public.center_memberships(center_id, center_role, user_id)
  where status = 'active';

create trigger centers_set_updated_at
before update on public.centers
for each row execute function public.set_current_timestamp_updated_at();

create trigger center_memberships_set_updated_at
before update on public.center_memberships
for each row execute function public.set_current_timestamp_updated_at();

alter table public.centers enable row level security;
alter table public.center_memberships enable row level security;
alter table public.center_membership_permissions enable row level security;
alter table public.center_role_permissions enable row level security;

revoke all on table public.centers from public, anon, authenticated;
revoke all on table public.center_memberships from public, anon, authenticated;
revoke all on table public.center_membership_permissions from public, anon, authenticated;
revoke all on table public.center_role_permissions from public, anon, authenticated;

create or replace function public.has_center_permission(
  requested_center_id uuid,
  permission_code_value text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    (select auth.uid()) is not null
    and exists (
      select 1
      from public.profiles as profile
      where profile.id = (select auth.uid())
        and profile.account_status = 'active'
    )
    and (
      exists (
        select 1
        from public.user_roles as user_role
        join public.roles as role_row on role_row.id = user_role.role_id
        join public.role_permissions as role_permission on role_permission.role_id = role_row.id
        join public.permissions as permission_row
          on permission_row.code = role_permission.permission_code
         and permission_row.is_active
        where user_role.user_id = (select auth.uid())
          and user_role.status = 'active'
          and role_row.code = 'super_admin'
          and permission_row.code = permission_code_value
          and exists (select 1 from public.centers where id = requested_center_id)
      )
      or exists (
        select 1
        from public.center_memberships as membership
        join public.centers as center_row
          on center_row.id = membership.center_id
         and center_row.status = 'active'
        where membership.center_id = requested_center_id
          and membership.user_id = (select auth.uid())
          and membership.status = 'active'
          and (
            exists (
              select 1
              from public.center_role_permissions as role_permission
              join public.permissions as permission_row
                on permission_row.code = role_permission.permission_code
               and permission_row.is_active
              where role_permission.center_role = membership.center_role
                and permission_row.code = permission_code_value
            )
            or exists (
              select 1
              from public.center_membership_permissions as membership_permission
              join public.permissions as permission_row
                on permission_row.code = membership_permission.permission_code
               and permission_row.is_active
              where membership_permission.membership_id = membership.id
                and permission_row.code = permission_code_value
            )
          )
      )
    );
$$;

alter function public.has_center_permission(uuid, text) owner to postgres;
revoke all on function public.has_center_permission(uuid, text) from public, anon;
grant execute on function public.has_center_permission(uuid, text) to authenticated;

create policy centers_read_authorized
on public.centers for select to authenticated
using (public.has_center_permission(id, 'center.read'));

create policy center_memberships_read_authorized
on public.center_memberships for select to authenticated
using (
  public.has_center_permission(center_id, 'center.read')
  and (
    user_id = (select auth.uid())
    or public.has_center_permission(center_id, 'center.manage_staff')
    or public.has_center_permission(center_id, 'center.assign_manager')
  )
);

create policy center_membership_permissions_read_authorized
on public.center_membership_permissions for select to authenticated
using (
  exists (
    select 1
    from public.center_memberships as membership
    where membership.id = membership_id
      and public.has_center_permission(membership.center_id, 'center.read')
      and (
        membership.user_id = (select auth.uid())
        or public.has_center_permission(membership.center_id, 'center.manage_staff')
        or public.has_center_permission(membership.center_id, 'center.assign_manager')
      )
  )
);

-- Metadata is intentionally excluded from direct authenticated SELECT. A future
-- reviewed RPC may expose an explicit non-PII projection when operationally needed.
grant select (id, code, name, slug, center_type, status, region, created_at, updated_at)
  on public.centers to authenticated;
grant select (id, center_id, user_id, center_role, status, assigned_at, assigned_by, created_at, updated_at)
  on public.center_memberships to authenticated;
grant select (membership_id, permission_code, granted_at, granted_by)
  on public.center_membership_permissions to authenticated;

create or replace function private.write_center_audit_event(
  actor_user_id_value uuid,
  actor_role_value text,
  action_value text,
  center_id_value uuid,
  target_user_id_value uuid default null,
  metadata_value jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  if action_value not in (
    'center.created', 'center.updated', 'center.suspended',
    'center.manager_assigned', 'center.manager_removed',
    'center.staff_assigned', 'center.staff_removed',
    'center.membership_suspended'
  ) then
    raise exception 'Unsupported center audit action.';
  end if;

  return private.write_admin_audit_event(
    actor_user_id_value,
    actor_role_value,
    action_value,
    'center',
    center_id_value::text,
    target_user_id_value,
    coalesce(metadata_value, '{}'::jsonb)
  );
end;
$$;

alter function private.write_center_audit_event(uuid, text, text, uuid, uuid, jsonb)
  owner to postgres;
revoke all on function private.write_center_audit_event(uuid, text, text, uuid, uuid, jsonb)
  from public, anon, authenticated;

create or replace function public.get_current_center_context(requested_center_id uuid)
returns table (
  user_id uuid,
  center_id uuid,
  center_code text,
  center_name text,
  center_type text,
  center_status text,
  tenant_scope text,
  center_role text,
  permission_codes text[]
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null or requested_center_id is null then
    return;
  end if;

  if not exists (
    select 1 from public.profiles
    where id = current_user_id and account_status = 'active'
  ) then
    return;
  end if;

  if exists (
    select 1
    from public.user_roles as user_role
    join public.roles as role_row on role_row.id = user_role.role_id
    join public.role_permissions as role_permission on role_permission.role_id = role_row.id
    join public.permissions as permission_row
      on permission_row.code = role_permission.permission_code
     and permission_row.is_active
    where user_role.user_id = current_user_id
      and user_role.status = 'active'
      and role_row.code = 'super_admin'
      and permission_row.code = 'center.read'
  ) then
    return query
    select
      current_user_id,
      center_row.id,
      center_row.code,
      center_row.name,
      center_row.center_type,
      center_row.status,
      'global'::text,
      'super_admin'::text,
      coalesce(array_agg(distinct permission_row.code order by permission_row.code)
        filter (where permission_row.code like 'center.%'), array[]::text[])
    from public.centers as center_row
    cross join public.user_roles as user_role
    join public.roles as role_row on role_row.id = user_role.role_id
    join public.role_permissions as role_permission on role_permission.role_id = role_row.id
    join public.permissions as permission_row
      on permission_row.code = role_permission.permission_code
     and permission_row.is_active
    where center_row.id = requested_center_id
      and user_role.user_id = current_user_id
      and user_role.status = 'active'
      and role_row.code = 'super_admin'
    group by center_row.id;
    return;
  end if;

  return query
  select
    current_user_id,
    center_row.id,
    center_row.code,
    center_row.name,
    center_row.center_type,
    center_row.status,
    'center'::text,
    membership.center_role,
    (
      select coalesce(array_agg(distinct permission_code order by permission_code), array[]::text[])
      from (
        select permission_row.code as permission_code
        from public.center_role_permissions as role_permission
        join public.permissions as permission_row
          on permission_row.code = role_permission.permission_code
         and permission_row.is_active
        where role_permission.center_role = membership.center_role
          and permission_row.code like 'center.%'
        union
        select permission_row.code
        from public.center_membership_permissions as membership_permission
        join public.permissions as permission_row
          on permission_row.code = membership_permission.permission_code
         and permission_row.is_active
        where membership_permission.membership_id = membership.id
      ) as effective_permissions
    )
  from public.center_memberships as membership
  join public.centers as center_row on center_row.id = membership.center_id
  where membership.user_id = current_user_id
    and membership.center_id = requested_center_id
    and membership.status = 'active'
    and center_row.status = 'active';
end;
$$;

alter function public.get_current_center_context(uuid) owner to postgres;
revoke all on function public.get_current_center_context(uuid) from public, anon;
grant execute on function public.get_current_center_context(uuid) to authenticated;

create or replace function public.get_accessible_centers()
returns table (
  center_id uuid,
  center_code text,
  center_name text,
  center_type text,
  center_status text,
  tenant_scope text,
  center_role text
)
language sql
stable
security definer
set search_path = ''
as $$
  with current_profile as (
    select id
    from public.profiles
    where id = (select auth.uid()) and account_status = 'active'
  ), global_access as (
    select 1
    from current_profile
    where exists (
      select 1
      from public.user_roles as user_role
      join public.roles as role_row on role_row.id = user_role.role_id
      join public.role_permissions as role_permission on role_permission.role_id = role_row.id
      join public.permissions as permission_row
        on permission_row.code = role_permission.permission_code
       and permission_row.is_active
      where user_role.user_id = current_profile.id
        and user_role.status = 'active'
        and role_row.code = 'super_admin'
        and permission_row.code = 'center.read'
    )
  )
  select center_row.id, center_row.code, center_row.name, center_row.center_type,
    center_row.status, 'global'::text, 'super_admin'::text
  from public.centers as center_row
  where exists (select 1 from global_access)
  union all
  select center_row.id, center_row.code, center_row.name, center_row.center_type,
    center_row.status, 'center'::text, membership.center_role
  from current_profile
  join public.center_memberships as membership on membership.user_id = current_profile.id
  join public.centers as center_row on center_row.id = membership.center_id
  where membership.status = 'active'
    and center_row.status = 'active'
    and not exists (select 1 from global_access)
  order by center_name, center_id;
$$;

alter function public.get_accessible_centers() owner to postgres;
revoke all on function public.get_accessible_centers() from public, anon;
grant execute on function public.get_accessible_centers() to authenticated;

create or replace function public.assign_center_membership(
  requested_center_id uuid,
  target_user_id uuid,
  requested_center_role text,
  approval_reference text,
  requested_permission_codes text[] default array[]::text[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_user_id uuid := (select auth.uid());
  actor_role_value text;
  membership_id_value uuid;
  permission_code_value text;
  normalized_permissions text[] := coalesce(requested_permission_codes, array[]::text[]);
begin
  if actor_user_id is null or not exists (
    select 1 from public.profiles
    where id = actor_user_id and account_status = 'active'
  ) then
    raise exception 'ACTIVE_ADMIN_REQUIRED';
  end if;

  if approval_reference is null
     or approval_reference !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{2,127}$' then
    raise exception 'VALID_APPROVAL_REFERENCE_REQUIRED';
  end if;

  if requested_center_role not in ('center_manager', 'center_staff') then
    raise exception 'INVALID_CENTER_ROLE';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = target_user_id and account_status = 'active'
  ) then
    raise exception 'ACTIVE_TARGET_REQUIRED';
  end if;

  if requested_center_role = 'center_manager' then
    if not public.has_center_permission(requested_center_id, 'center.assign_manager') then
      raise exception 'CENTER_MANAGER_ASSIGNMENT_DENIED';
    end if;
    if cardinality(normalized_permissions) <> 0 then
      raise exception 'CENTER_MANAGER_USES_BASELINE_PERMISSIONS';
    end if;
  else
    if not public.has_center_permission(requested_center_id, 'center.manage_staff') then
      raise exception 'CENTER_STAFF_ASSIGNMENT_DENIED';
    end if;

    if exists (
      select 1 from unnest(normalized_permissions) as requested(code)
      where requested.code <> 'center.audit'
         or not public.has_center_permission(requested_center_id, requested.code)
    ) then
      raise exception 'INVALID_OR_UNGRANTABLE_STAFF_PERMISSION';
    end if;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(
      'bizaito.center.membership:' || requested_center_id::text || ':' || target_user_id::text,
      0
    )
  );

  -- Serialize manager-count changes before the upsert statement begins. The
  -- row trigger remains the final invariant guard for every SQL write path.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('bizaito.center.manager:' || requested_center_id::text, 0)
  );

  insert into public.center_memberships (
    center_id, user_id, center_role, status, assigned_at, assigned_by
  ) values (
    requested_center_id, target_user_id, requested_center_role, 'active', now(), actor_user_id
  )
  on conflict (center_id, user_id) do update
    set center_role = excluded.center_role,
        status = 'active',
        assigned_at = now(),
        assigned_by = actor_user_id
  returning id into membership_id_value;

  delete from public.center_membership_permissions
  where membership_id = membership_id_value;

  if requested_center_role = 'center_staff' then
    for permission_code_value in
      select distinct requested.code from unnest(normalized_permissions) as requested(code)
    loop
      insert into public.center_membership_permissions (
        membership_id, permission_code, granted_by
      ) values (
        membership_id_value, permission_code_value, actor_user_id
      );
    end loop;
  end if;

  select case
    when public.has_admin_permission('center.assign_manager') then 'super_admin'
    else 'center_manager'
  end into actor_role_value;

  perform private.write_center_audit_event(
    actor_user_id,
    actor_role_value,
    case
      when requested_center_role = 'center_manager' then 'center.manager_assigned'
      else 'center.staff_assigned'
    end,
    requested_center_id,
    target_user_id,
    jsonb_build_object(
      'membership_id', membership_id_value,
      'approval_reference', approval_reference
    )
  );

  return membership_id_value;
end;
$$;

alter function public.assign_center_membership(uuid, uuid, text, text, text[]) owner to postgres;
revoke all on function public.assign_center_membership(uuid, uuid, text, text, text[])
  from public, anon;
grant execute on function public.assign_center_membership(uuid, uuid, text, text, text[])
  to authenticated;

create or replace function public.set_center_membership_status(
  requested_membership_id uuid,
  requested_status text,
  approval_reference text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  actor_user_id uuid := (select auth.uid());
  actor_role_value text;
  membership_row public.center_memberships%rowtype;
begin
  if actor_user_id is null or not exists (
    select 1 from public.profiles
    where id = actor_user_id and account_status = 'active'
  ) then
    raise exception 'ACTIVE_ADMIN_REQUIRED';
  end if;

  if requested_status not in ('suspended', 'ended') then
    raise exception 'INVALID_MEMBERSHIP_STATUS';
  end if;

  if approval_reference is null
     or approval_reference !~ '^[A-Za-z0-9][A-Za-z0-9._:/-]{2,127}$' then
    raise exception 'VALID_APPROVAL_REFERENCE_REQUIRED';
  end if;

  select * into membership_row
  from public.center_memberships
  where id = requested_membership_id
  for update;

  if not found then
    raise exception 'CENTER_MEMBERSHIP_NOT_FOUND';
  end if;

  -- Acquire the same center-wide lock used by the invariant trigger before
  -- the UPDATE statement starts, so concurrent RPC removals are serialized.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('bizaito.center.manager:' || membership_row.center_id::text, 0)
  );

  if membership_row.center_role = 'center_manager' then
    if not public.has_center_permission(membership_row.center_id, 'center.assign_manager') then
      raise exception 'CENTER_MANAGER_REMOVAL_DENIED';
    end if;
  else
    if not public.has_center_permission(membership_row.center_id, 'center.manage_staff') then
      raise exception 'CENTER_STAFF_REMOVAL_DENIED';
    end if;
  end if;

  if actor_user_id = membership_row.user_id
     and not public.has_admin_permission('center.assign_manager') then
    raise exception 'CENTER_SELF_STATUS_CHANGE_DENIED';
  end if;

  update public.center_memberships
  set status = requested_status,
      assigned_by = actor_user_id
  where id = requested_membership_id;

  select case
    when public.has_admin_permission('center.assign_manager') then 'super_admin'
    else 'center_manager'
  end into actor_role_value;

  perform private.write_center_audit_event(
    actor_user_id,
    actor_role_value,
    case
      when requested_status = 'suspended' then 'center.membership_suspended'
      when membership_row.center_role = 'center_manager' then 'center.manager_removed'
      else 'center.staff_removed'
    end,
    membership_row.center_id,
    membership_row.user_id,
    jsonb_build_object(
      'membership_id', requested_membership_id,
      'approval_reference', approval_reference
    )
  );
end;
$$;

alter function public.set_center_membership_status(uuid, text, text) owner to postgres;
revoke all on function public.set_center_membership_status(uuid, text, text)
  from public, anon;
grant execute on function public.set_center_membership_status(uuid, text, text)
  to authenticated;

create or replace function private.protect_last_center_manager()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  active_manager_count bigint;
  removes_active_manager boolean;
  current_center_status text;
begin
  if old.center_role <> 'center_manager' or old.status <> 'active' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  removes_active_manager := tg_op = 'DELETE'
    or new.center_role <> 'center_manager'
    or new.status <> 'active'
    or new.center_id <> old.center_id;

  if not removes_active_manager then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('bizaito.center.manager:' || old.center_id::text, 0)
  );

  select status into current_center_status
  from public.centers where id = old.center_id;

  if current_center_status <> 'active' then
    return case when tg_op = 'DELETE' then old else new end;
  end if;

  select count(*) into active_manager_count
  from public.center_memberships
  where center_id = old.center_id
    and center_role = 'center_manager'
    and status = 'active';

  if active_manager_count <= 1 then
    raise exception 'The last active manager of an active center cannot be removed.';
  end if;

  return case when tg_op = 'DELETE' then old else new end;
end;
$$;

alter function private.protect_last_center_manager() owner to postgres;
revoke all on function private.protect_last_center_manager() from public, anon, authenticated;

create trigger protect_last_center_manager_assignment
before update or delete on public.center_memberships
for each row execute function private.protect_last_center_manager();

create or replace function private.require_manager_before_center_activation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'active'
     and (tg_op = 'INSERT' or old.status <> 'active')
     and not exists (
       select 1 from public.center_memberships
       where center_id = new.id
         and center_role = 'center_manager'
         and status = 'active'
     ) then
    raise exception 'An active center must have at least one active manager.';
  end if;
  return new;
end;
$$;

alter function private.require_manager_before_center_activation() owner to postgres;
revoke all on function private.require_manager_before_center_activation() from public, anon, authenticated;

create trigger require_manager_before_center_activation
before insert or update of status on public.centers
for each row execute function private.require_manager_before_center_activation();

-- Center memberships may unlock the admin shell, but scoped center permissions
-- remain available only through get_current_center_context/has_center_permission.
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
  with current_profile as (
    select profile.id, profile.account_status
    from public.profiles as profile
    where profile.id = (select auth.uid())
      and profile.account_status = 'active'
  ), effective_roles as (
    select role_row.code
    from current_profile
    join public.user_roles as user_role
      on user_role.user_id = current_profile.id and user_role.status = 'active'
    join public.roles as role_row on role_row.id = user_role.role_id
    union
    select membership.center_role
    from current_profile
    join public.center_memberships as membership
      on membership.user_id = current_profile.id and membership.status = 'active'
    join public.centers as center_row
      on center_row.id = membership.center_id and center_row.status = 'active'
  ), effective_permissions as (
    select permission_row.code
    from current_profile
    join public.user_roles as user_role
      on user_role.user_id = current_profile.id and user_role.status = 'active'
    join public.roles as role_row on role_row.id = user_role.role_id
    join public.role_permissions as role_permission on role_permission.role_id = role_row.id
    join public.permissions as permission_row
      on permission_row.code = role_permission.permission_code and permission_row.is_active
    union
    select 'admin.access'::text
    from effective_roles
    where code in ('center_manager', 'center_staff')
  )
  select
    current_profile.id,
    current_profile.account_status,
    (select array_agg(code order by code) from effective_roles),
    (select array_agg(code order by code) from effective_permissions)
  from current_profile
  where exists (select 1 from effective_permissions where code = 'admin.access');
$$;

alter function public.get_current_admin_context() owner to postgres;
revoke all on function public.get_current_admin_context() from public, anon;
grant execute on function public.get_current_admin_context() to authenticated;
