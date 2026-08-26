-- LOCAL E2E TEST FOUNDATION ONLY.
-- Do not apply to Production until retention, anonymization, and rejoin policy
-- have completed legal/security review.

create function public.delete_own_account_local()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  last_sign_in_at_value timestamptz;
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  select last_sign_in_at
  into last_sign_in_at_value
  from auth.users
  where id = current_user_id
  for update;

  if not found then
    raise exception 'AUTH_REQUIRED';
  end if;

  if last_sign_in_at_value is null
    or last_sign_in_at_value < now() - interval '15 minutes'
  then
    raise exception 'RECENT_AUTH_REQUIRED';
  end if;

  delete from auth.users where id = current_user_id;

  if not found then
    raise exception 'ACCOUNT_DELETE_FAILED';
  end if;
end;
$$;

revoke all on function public.delete_own_account_local() from public;
grant execute on function public.delete_own_account_local() to authenticated;

comment on function public.delete_own_account_local() is
  'LOCAL E2E only: authenticated self-delete with a 15-minute recent-login requirement.';
