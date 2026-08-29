-- EMERGENCY ROLLBACK PROPOSAL ONLY. NEVER EXECUTE AUTOMATICALLY.
-- This proposal restores the prior public-profile lookup behavior without
-- restoring the unsafe broad table or consent-RPC grants found in remote drift.
-- WARNING: exact pre-cleanup remote ACLs are intentionally not restored because
-- they included excessive anon/authenticated privileges. Capture and review the
-- live ACL snapshot before any approved rollback execution.

begin;

alter table public.legal_documents enable row level security;
alter table public.profiles enable row level security;

-- Keep the locally intended least-privilege table ACLs. This is a compensating
-- rollback, not permission reopening: legal documents remain read-only and each
-- authenticated member can read only the listed columns on their own profile.
revoke all privileges on table public.legal_documents from public, anon, authenticated;
revoke all privileges on table public.profiles from public, anon, authenticated;

grant select on table public.legal_documents to authenticated;
grant select (id, display_name, username, avatar_path, bio, account_status, created_at, updated_at)
on table public.profiles
to authenticated;
grant update (display_name, username, avatar_path, bio)
on table public.profiles
to authenticated;

-- Restore the former public-profile policy only for anon, and only with the
-- public columns required by the legacy direct lookup. Authenticated callers use
-- profiles_select_own for base-table reads and the RPC for other public profiles.
grant select (display_name, username, bio)
on table public.profiles
to anon;

do $policy$
begin
  if not exists (
    select 1
    from pg_catalog.pg_policy
    where polrelid = 'public.profiles'::regclass
      and polname = 'profiles_public_read'
  ) then
    create policy profiles_public_read
    on public.profiles
    for select
    to anon
    using (account_status = 'active' and username is not null);
  end if;
end
$policy$;

alter policy profiles_public_read
on public.profiles
to anon
using (account_status = 'active' and username is not null);

-- Restore the prior referral-only function body. CREATE OR REPLACE preserves the
-- existing function owner; SECURITY DEFINER and search_path match local history.
create or replace function public.get_public_profile_by_referral(code_value text)
returns table(display_name text, username text, bio text)
language sql
security definer
set search_path = public
as $$
  select p.display_name, p.username, p.bio
  from public.referral_profiles rp
  join public.profiles p on p.id = rp.user_id
  where rp.referral_code = upper(btrim(code_value))
    and rp.status = 'active'
    and p.account_status = 'active';
$$;

revoke all privileges on function public.get_public_profile_by_referral(text) from public;
grant execute on function public.get_public_profile_by_referral(text) to anon, authenticated;

-- Do not restore anonymous consent operations. Local migration history grants
-- these SECURITY DEFINER RPCs only to authenticated users.
revoke all privileges on function public.begin_signup(text) from public, anon;
revoke all privileges on function public.get_required_consent_state() from public, anon;
revoke all privileges on function public.complete_signup(text, boolean, boolean) from public, anon;
revoke all privileges on function public.set_optional_consent(text, boolean, text) from public, anon;

grant execute on function public.begin_signup(text) to authenticated;
grant execute on function public.get_required_consent_state() to authenticated;
grant execute on function public.complete_signup(text, boolean, boolean) to authenticated;
grant execute on function public.set_optional_consent(text, boolean, text) to authenticated;

-- TODO(approved rollback): compare the captured pre-apply ACL/policy snapshot with
-- this compensating state. Do not add table ALL grants or anon consent RPC grants.

commit;
