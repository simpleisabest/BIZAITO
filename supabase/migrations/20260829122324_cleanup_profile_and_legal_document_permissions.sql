-- Restore least-privilege access for legal documents and member profiles.
-- Consent RPCs remain available to authenticated users only.

begin;

alter table public.legal_documents enable row level security;
alter table public.profiles enable row level security;

-- Remove legacy/default table-level privileges before granting the minimum set.
revoke all privileges on table public.legal_documents from public, anon, authenticated;
revoke all privileges on table public.profiles from public, anon, authenticated;

grant select on table public.legal_documents to authenticated;

-- Authenticated members need these current columns for their own profile screens.
-- Column grants prevent future protected columns from becoming readable by default;
-- profiles_select_own below limits the granted columns to the caller's own row.
grant select (id, display_name, username, avatar_path, bio, account_status, created_at, updated_at)
on table public.profiles
to authenticated;

grant update (display_name, username, avatar_path, bio)
on table public.profiles
to authenticated;

-- A row policy cannot provide a safe column projection. Public profile reads use
-- get_public_profile_by_referral(text), which returns only display_name, username,
-- and bio. Removing this policy prevents authenticated callers from combining a
-- public-row policy with their own broader column privileges.
drop policy if exists profiles_public_read on public.profiles;

-- Create missing policies when reconciling an untracked remote schema.
do $policy$
begin
  if not exists (
    select 1
    from pg_catalog.pg_policy
    where polrelid = 'public.legal_documents'::regclass
      and polname = 'legal_documents_read_published'
  ) then
    create policy legal_documents_read_published
    on public.legal_documents
    for select
    to authenticated
    using (status = 'published' and effective_date <= now());
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_policy
    where polrelid = 'public.profiles'::regclass
      and polname = 'profiles_select_own'
  ) then
    create policy profiles_select_own
    on public.profiles
    for select
    to authenticated
    using ((select auth.uid()) = id);
  end if;

  if not exists (
    select 1
    from pg_catalog.pg_policy
    where polrelid = 'public.profiles'::regclass
      and polname = 'profiles_update_own'
  ) then
    create policy profiles_update_own
    on public.profiles
    for update
    to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id);
  end if;
end
$policy$;

-- Normalize existing policies as well as newly created policies.
alter policy legal_documents_read_published
on public.legal_documents
to authenticated
using (status = 'published' and effective_date <= now());

alter policy profiles_select_own
on public.profiles
to authenticated
using ((select auth.uid()) = id);

alter policy profiles_update_own
on public.profiles
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

-- Preserve public profile URLs without exposing the profiles base table. The
-- existing function signature, owner, SECURITY DEFINER mode, and search_path are
-- retained; only the limited three-column lookup gains username fallback.
create or replace function public.get_public_profile_by_referral(code_value text)
returns table(display_name text, username text, bio text)
language sql
security definer
set search_path = public
as $$
  select candidate.display_name, candidate.username, candidate.bio
  from (
    select p.display_name, p.username, p.bio, 0 as priority
    from public.profiles p
    where p.username = lower(btrim(code_value))
      and p.account_status = 'active'

    union all

    select p.display_name, p.username, p.bio, 1 as priority
    from public.referral_profiles rp
    join public.profiles p on p.id = rp.user_id
    where rp.referral_code = upper(btrim(code_value))
      and rp.status = 'active'
      and p.account_status = 'active'
  ) as candidate
  order by candidate.priority
  limit 1;
$$;

revoke all privileges on function public.get_public_profile_by_referral(text) from public;
grant execute on function public.get_public_profile_by_referral(text) to anon, authenticated;

-- These SECURITY DEFINER consent RPCs are invoked only after authentication.
revoke all privileges on function public.begin_signup(text) from public, anon;
revoke all privileges on function public.get_required_consent_state() from public, anon;
revoke all privileges on function public.complete_signup(text, boolean, boolean) from public, anon;
revoke all privileges on function public.set_optional_consent(text, boolean, text) from public, anon;

grant execute on function public.begin_signup(text) to authenticated;
grant execute on function public.get_required_consent_state() to authenticated;
grant execute on function public.complete_signup(text, boolean, boolean) to authenticated;
grant execute on function public.set_optional_consent(text, boolean, text) to authenticated;

commit;
