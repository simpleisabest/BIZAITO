-- Account recovery contacts are separate from the Supabase Auth login identity.
-- Raw one-time codes are never stored; only server-keyed hashes are persisted.

create table public.account_recovery_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  contact_type text not null,
  contact_value text not null,
  contact_value_normalized text not null,
  is_verified boolean not null default false,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint account_recovery_contacts_type_check check (contact_type in ('recovery_email')),
  constraint account_recovery_contacts_value_check check (
    contact_value = contact_value_normalized
    and contact_value_normalized = lower(btrim(contact_value_normalized))
    and char_length(contact_value_normalized) between 3 and 320
    and contact_value_normalized ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ),
  constraint account_recovery_contacts_verification_check check (
    (is_verified and verified_at is not null)
    or (not is_verified and verified_at is null)
  ),
  unique (user_id, contact_type)
);

create unique index account_recovery_contacts_verified_value_key
on public.account_recovery_contacts (contact_type, contact_value_normalized)
where is_verified;

create index account_recovery_contacts_user_idx
on public.account_recovery_contacts (user_id, contact_type);

create trigger account_recovery_contacts_set_updated_at
before update on public.account_recovery_contacts
for each row execute function public.set_current_timestamp_updated_at();

create function public.protect_account_recovery_contact()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (
    select 1 from auth.users
    where id = new.user_id and lower(btrim(email)) = new.contact_value_normalized
  ) then
    raise exception 'RECOVERY_EMAIL_MUST_DIFFER';
  end if;
  if tg_op = 'UPDATE' and new.contact_value_normalized <> old.contact_value_normalized then
    new.is_verified := false;
    new.verified_at := null;
  end if;
  return new;
end;
$$;

create trigger account_recovery_contacts_protect
before insert or update on public.account_recovery_contacts
for each row execute function public.protect_account_recovery_contact();

create table public.account_recovery_challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  contact_id uuid references public.account_recovery_contacts (id) on delete cascade,
  purpose text not null,
  destination_value text,
  destination_hash text not null,
  token_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  attempt_count smallint not null default 0,
  created_at timestamptz not null default now(),
  constraint account_recovery_challenges_purpose_check
    check (purpose in ('register_recovery_email', 'find_login_email')),
  constraint account_recovery_challenges_expiry_check check (expires_at > created_at),
  constraint account_recovery_challenges_attempt_check check (attempt_count between 0 and 5),
  constraint account_recovery_challenges_destination_check check (
    (purpose = 'register_recovery_email' and destination_value is not null)
    or (purpose = 'find_login_email' and destination_value is null)
  )
);

create index account_recovery_challenges_rate_limit_idx
on public.account_recovery_challenges (destination_hash, purpose, created_at desc);

alter table public.account_recovery_contacts enable row level security;
alter table public.account_recovery_challenges enable row level security;

create policy account_recovery_contacts_select_own
on public.account_recovery_contacts for select to authenticated
using ((select auth.uid()) = user_id);

create policy account_recovery_contacts_insert_own
on public.account_recovery_contacts for insert to authenticated
with check (
  (select auth.uid()) = user_id
  and exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and account_status = 'active'
  )
);

create policy account_recovery_contacts_update_own
on public.account_recovery_contacts for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on public.account_recovery_contacts from anon, authenticated;
grant select on public.account_recovery_contacts to authenticated;
grant insert (user_id, contact_type, contact_value, contact_value_normalized)
on public.account_recovery_contacts to authenticated;
grant update (contact_value, contact_value_normalized)
on public.account_recovery_contacts to authenticated;
revoke all on public.account_recovery_challenges from anon, authenticated;

create function public.consume_account_recovery_challenge(
  challenge_id_value uuid,
  token_hash_value text,
  purpose_value text,
  expected_user_id_value uuid default null
)
returns table (recovery_user_id uuid, recovery_contact_id uuid)
language plpgsql security definer set search_path = '' as $$
declare
  challenge_record public.account_recovery_challenges%rowtype;
  contact_record_id uuid;
begin
  select * into challenge_record
  from public.account_recovery_challenges
  where id = challenge_id_value
  for update;

  if not found
    or challenge_record.purpose <> purpose_value
    or challenge_record.consumed_at is not null
    or challenge_record.expires_at <= now()
    or challenge_record.attempt_count >= 5
    or (expected_user_id_value is not null and challenge_record.user_id is distinct from expected_user_id_value)
  then
    return;
  end if;

  update public.account_recovery_challenges
  set attempt_count = attempt_count + 1
  where id = challenge_id_value;

  if challenge_record.token_hash <> token_hash_value then return; end if;

  if purpose_value = 'register_recovery_email' then
    insert into public.account_recovery_contacts (
      user_id, contact_type, contact_value, contact_value_normalized, is_verified, verified_at
    ) values (
      challenge_record.user_id, 'recovery_email', challenge_record.destination_value,
      challenge_record.destination_value, true, now()
    )
    on conflict (user_id, contact_type) do update
    set contact_value = excluded.contact_value,
        contact_value_normalized = excluded.contact_value_normalized,
        is_verified = true,
        verified_at = now(),
        updated_at = now()
    returning id into contact_record_id;
  else
    contact_record_id := challenge_record.contact_id;
  end if;

  update public.account_recovery_challenges set consumed_at = now() where id = challenge_id_value;
  return query select challenge_record.user_id, contact_record_id;
end;
$$;

revoke all on function public.consume_account_recovery_challenge(uuid,text,text,uuid) from public;
grant execute on function public.consume_account_recovery_challenge(uuid,text,text,uuid) to service_role;

comment on table public.account_recovery_contacts is
  'Verified account recovery channels. Login identity remains in Supabase Auth.';
comment on table public.account_recovery_challenges is
  'Server-only, expiring and single-use recovery contact verification challenges.';
