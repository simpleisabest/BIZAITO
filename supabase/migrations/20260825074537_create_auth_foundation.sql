-- BIZAITO Auth Foundation
-- Supabase Auth (auth.users) remains the single authentication source.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  username text,
  avatar_path text,
  bio text,
  account_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint profiles_display_name_check
    check (
      display_name is null
      or char_length(btrim(display_name)) between 1 and 80
    ),
  constraint profiles_username_check
    check (
      username is null
      or (
        username = lower(username)
        and char_length(username) between 3 and 30
        and username ~ '^[a-z0-9][a-z0-9_-]*[a-z0-9]$'
      )
    ),
  constraint profiles_avatar_path_check
    check (avatar_path is null or char_length(avatar_path) between 1 and 1024),
  constraint profiles_bio_check
    check (bio is null or char_length(bio) <= 1000),
  constraint profiles_account_status_check
    check (
      account_status in ('active', 'suspended', 'withdrawal_pending', 'withdrawn')
    )
);

create unique index profiles_username_key
  on public.profiles (username)
  where username is not null;

create index profiles_account_status_idx
  on public.profiles (account_status);

create table public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  system_role boolean not null default true,
  created_at timestamptz not null default now(),

  constraint roles_code_check
    check (
      char_length(code) between 2 and 50
      and code ~ '^[a-z][a-z0-9_]*$'
    ),
  constraint roles_name_check
    check (char_length(btrim(name)) between 1 and 80),
  constraint roles_description_check
    check (description is null or char_length(description) <= 500)
);

create table public.user_roles (
  user_id uuid not null references public.profiles (id) on delete cascade,
  role_id uuid not null references public.roles (id) on delete restrict,
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users (id) on delete set null,
  status text not null default 'active',

  primary key (user_id, role_id),
  constraint user_roles_status_check
    check (status in ('active', 'revoked'))
);

create index user_roles_active_role_idx
  on public.user_roles (role_id, user_id)
  where status = 'active';

create or replace function public.set_current_timestamp_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_current_timestamp_updated_at();

insert into public.roles (id, code, name, description, system_role)
values
  ('00000000-0000-4000-8000-000000000001', 'user', 'User', '일반 회원', true),
  ('00000000-0000-4000-8000-000000000002', 'pro', 'PRO', '승인된 전문가 역할', true),
  ('00000000-0000-4000-8000-000000000003', 'instructor', 'Instructor', '교육 과정 강사 역할', true),
  ('00000000-0000-4000-8000-000000000004', 'contributor', 'Contributor', 'NEWS 기고자 역할', true),
  ('00000000-0000-4000-8000-000000000005', 'journalist', 'Journalist', 'NEWS 기자단 역할', true),
  ('00000000-0000-4000-8000-000000000006', 'editor', 'Editor', '콘텐츠 편집자 역할', true),
  ('00000000-0000-4000-8000-000000000007', 'admin', 'Admin', '플랫폼 관리자 역할', true)
on conflict (code) do nothing;

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;

comment on table public.profiles is
  'Minimal application profile linked one-to-one with auth.users.';
comment on column public.profiles.username is
  'Optional, unique lowercase public handle; distinct from display_name.';
comment on column public.profiles.avatar_path is
  'Optional Storage object path. Public or signed URLs are derived at read time.';
comment on table public.roles is
  'Platform role definitions. Professional levels and certifications are not roles.';
comment on table public.user_roles is
  'Current many-to-many role assignments. Role changes are audited separately.';
