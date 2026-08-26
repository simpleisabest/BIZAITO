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
revoke all on function public.get_public_profile_by_referral(text) from public;
grant execute on function public.get_public_profile_by_referral(text) to anon, authenticated;
