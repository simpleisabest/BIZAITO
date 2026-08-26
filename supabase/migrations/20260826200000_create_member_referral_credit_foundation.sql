-- BIZAITO reusable Member / Direct Referral / Non-cash Credit foundation.
-- Local validation only. Business rules require approval before Production.

create table public.referral_levels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  status text not null default 'draft',
  qualification_rule jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint referral_levels_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,49}$'),
  constraint referral_levels_status_check check (status in ('draft', 'active', 'inactive'))
);

create table public.referral_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  referral_code text not null unique,
  level_id uuid references public.referral_levels(id) on delete set null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint referral_profiles_code_check check (referral_code ~ '^BIZ-[A-Z0-9]{8}$'),
  constraint referral_profiles_status_check check (status in ('active', 'suspended', 'closed'))
);

create trigger referral_profiles_set_updated_at
before update on public.referral_profiles
for each row execute function public.set_current_timestamp_updated_at();

create table public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_user_id uuid not null references auth.users(id) on delete cascade,
  referred_user_id uuid not null references auth.users(id) on delete cascade,
  referral_code text not null,
  referred_at timestamptz not null default now(),
  qualified_at timestamptz,
  status text not null default 'signed_up',
  source text,
  campaign text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint referrals_one_referrer_per_member unique (referred_user_id),
  constraint referrals_not_self_check check (referrer_user_id <> referred_user_id),
  constraint referrals_status_check check (status in ('invited', 'signed_up', 'verified', 'qualified', 'active', 'inactive', 'blocked')),
  constraint referrals_source_check check (source is null or char_length(source) between 1 and 80),
  constraint referrals_campaign_check check (campaign is null or char_length(campaign) between 1 and 120)
);

create index referrals_referrer_status_idx on public.referrals(referrer_user_id, status);

create trigger referrals_set_updated_at
before update on public.referrals
for each row execute function public.set_current_timestamp_updated_at();

create function public.prevent_referral_cycle()
returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (
    with recursive ancestors(user_id) as (
      select new.referrer_user_id
      union
      select r.referrer_user_id
      from public.referrals r join ancestors a on r.referred_user_id = a.user_id
    )
    select 1 from ancestors where user_id = new.referred_user_id
  ) then
    raise exception 'REFERRAL_CYCLE_NOT_ALLOWED';
  end if;
  return new;
end;
$$;

create trigger referrals_prevent_cycle
before insert or update of referrer_user_id, referred_user_id on public.referrals
for each row execute function public.prevent_referral_cycle();

create table public.referral_event_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  constraint referral_event_types_code_check check (code ~ '^[A-Z][A-Z0-9_]{2,79}$'),
  constraint referral_event_types_status_check check (status in ('active', 'inactive'))
);

insert into public.referral_event_types(code, name, description) values
  ('SIGNUP_COMPLETED', 'Signup completed', 'Required signup consent completed'),
  ('PROFILE_COMPLETED', 'Profile completed', 'Approved profile completion threshold met'),
  ('FIRST_PURCHASE', 'First purchase', 'First eligible paid activity'),
  ('SUBSCRIPTION_STARTED', 'Subscription started', 'Eligible subscription started'),
  ('SUBSCRIPTION_RENEWED', 'Subscription renewed', 'Eligible subscription renewed'),
  ('ACADEMY_PURCHASED', 'Academy purchased', 'Eligible academy purchase'),
  ('MARKET_PURCHASED', 'Market purchased', 'Eligible market purchase'),
  ('PROJECT_COMPLETED', 'Project completed', 'Eligible project completed'),
  ('AD_PURCHASED', 'Ad purchased', 'Eligible advertising purchase')
on conflict(code) do nothing;

create table public.referral_events (
  id uuid primary key default gen_random_uuid(),
  event_type_id uuid not null references public.referral_event_types(id) on delete restrict,
  actor_user_id uuid not null references auth.users(id) on delete cascade,
  referral_id uuid references public.referrals(id) on delete set null,
  idempotency_key text not null unique,
  source_type text not null,
  source_id text,
  platform_revenue numeric(20,4),
  status text not null default 'pending',
  occurred_at timestamptz not null default now(),
  confirmed_at timestamptz,
  reversed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint referral_events_status_check check (status in ('pending', 'confirmed', 'reversed', 'rejected')),
  constraint referral_events_revenue_check check (platform_revenue is null or platform_revenue >= 0),
  constraint referral_events_idempotency_check check (char_length(idempotency_key) between 8 and 200)
);

create table public.credit_rules (
  id uuid primary key default gen_random_uuid(),
  event_type_id uuid not null references public.referral_event_types(id) on delete restrict,
  name text not null,
  reward_type text not null,
  fixed_credit numeric(20,4),
  platform_revenue_percent numeric(9,6),
  per_user_limit integer,
  validity_days integer,
  status text not null default 'draft',
  valid_from timestamptz,
  valid_to timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint credit_rules_reward_type_check check (reward_type in ('fixed_credit', 'percent_of_platform_revenue')),
  constraint credit_rules_value_check check (
    (reward_type = 'fixed_credit' and fixed_credit > 0 and platform_revenue_percent is null)
    or (reward_type = 'percent_of_platform_revenue' and platform_revenue_percent > 0 and platform_revenue_percent <= 1 and fixed_credit is null)
  ),
  constraint credit_rules_status_check check (status in ('draft', 'active', 'inactive', 'archived')),
  constraint credit_rules_limit_check check (per_user_limit is null or per_user_limit > 0),
  constraint credit_rules_validity_check check (validity_days is null or validity_days > 0),
  constraint credit_rules_date_check check (valid_to is null or valid_from is null or valid_to > valid_from)
);

create trigger credit_rules_set_updated_at
before update on public.credit_rules
for each row execute function public.set_current_timestamp_updated_at();

create table public.credit_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  credit_unit text not null default 'service_credit',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint credit_accounts_id_user_key unique (id, user_id),
  constraint credit_accounts_unit_check check (credit_unit = 'service_credit'),
  constraint credit_accounts_status_check check (status in ('active', 'suspended', 'closed'))
);

create trigger credit_accounts_set_updated_at
before update on public.credit_accounts
for each row execute function public.set_current_timestamp_updated_at();

create table public.credit_transactions (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.credit_accounts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(20,4) not null,
  transaction_type text not null,
  source_type text not null,
  source_id text,
  referral_id uuid references public.referrals(id) on delete set null,
  rule_id uuid references public.credit_rules(id) on delete set null,
  event_id uuid references public.referral_events(id) on delete set null,
  reversal_of_id uuid references public.credit_transactions(id) on delete restrict,
  idempotency_key text not null unique,
  status text not null default 'pending',
  description text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  reversed_at timestamptz,
  constraint credit_transactions_type_check check (transaction_type in ('earn', 'use', 'expire', 'adjust', 'cancel', 'refund')),
  constraint credit_transactions_status_check check (status in ('pending', 'confirmed', 'reversed', 'cancelled')),
  constraint credit_transactions_amount_check check (amount <> 0),
  constraint credit_transactions_account_owner_fk foreign key (account_id, user_id)
    references public.credit_accounts(id, user_id) on delete cascade,
  constraint credit_transactions_idempotency_check check (char_length(idempotency_key) between 8 and 200)
);

create index credit_transactions_user_created_idx on public.credit_transactions(user_id, created_at desc);
create index credit_transactions_account_status_idx on public.credit_transactions(account_id, status, created_at desc);

alter table public.referral_levels enable row level security;
alter table public.referral_profiles enable row level security;
alter table public.referrals enable row level security;
alter table public.referral_event_types enable row level security;
alter table public.referral_events enable row level security;
alter table public.credit_rules enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.credit_transactions enable row level security;

create policy referral_levels_read_active on public.referral_levels for select to authenticated using (status = 'active');
create policy referral_profiles_read_own on public.referral_profiles for select to authenticated using ((select auth.uid()) = user_id);
create policy referrals_read_participating on public.referrals for select to authenticated using ((select auth.uid()) in (referrer_user_id, referred_user_id));
create policy referral_event_types_read_active on public.referral_event_types for select to authenticated using (status = 'active');
create policy referral_events_read_actor on public.referral_events for select to authenticated using ((select auth.uid()) = actor_user_id);
create policy credit_accounts_read_own on public.credit_accounts for select to authenticated using ((select auth.uid()) = user_id);
create policy credit_transactions_read_own on public.credit_transactions for select to authenticated using ((select auth.uid()) = user_id);

grant select on public.referral_levels, public.referral_profiles, public.referrals,
  public.referral_event_types, public.referral_events, public.credit_accounts,
  public.credit_transactions, public.consent_records to authenticated;

create function public.ensure_member_financial_foundation()
returns table(referral_code text, credit_account_id uuid)
language plpgsql security definer set search_path = '' as $$
declare
  current_user_id uuid := (select auth.uid());
  generated_code text;
  account_id_value uuid;
  attempt integer := 0;
begin
  if current_user_id is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists(select 1 from public.profiles where id=current_user_id and account_status='active') then
    raise exception 'ACTIVE_MEMBER_REQUIRED';
  end if;

  select rp.referral_code into generated_code from public.referral_profiles rp where rp.user_id=current_user_id;
  while generated_code is null loop
    attempt := attempt + 1;
    if attempt > 10 then raise exception 'REFERRAL_CODE_GENERATION_FAILED'; end if;
    generated_code := 'BIZ-' || upper(substr(md5(current_user_id::text || gen_random_uuid()::text), 1, 8));
    begin
      insert into public.referral_profiles(user_id, referral_code) values(current_user_id, generated_code);
    exception when unique_violation then generated_code := null;
    end;
  end loop;

  insert into public.credit_accounts(user_id) values(current_user_id)
  on conflict(user_id) do nothing;
  select ca.id into account_id_value from public.credit_accounts ca where ca.user_id=current_user_id;
  return query select generated_code, account_id_value;
end;
$$;

create function public.claim_direct_referral(code_value text, source_value text default null, campaign_value text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare current_user_id uuid := (select auth.uid()); referrer_id uuid; referral_id_value uuid;
begin
  if current_user_id is null then raise exception 'AUTH_REQUIRED'; end if;
  select user_id into referrer_id from public.referral_profiles where referral_code=upper(btrim(code_value)) and status='active';
  if referrer_id is null then raise exception 'REFERRAL_CODE_NOT_FOUND'; end if;
  if referrer_id=current_user_id then raise exception 'SELF_REFERRAL_NOT_ALLOWED'; end if;
  insert into public.referrals(referrer_user_id,referred_user_id,referral_code,source,campaign)
  values(referrer_id,current_user_id,upper(btrim(code_value)),source_value,campaign_value)
  returning id into referral_id_value;
  return referral_id_value;
exception when unique_violation then raise exception 'REFERRAL_ALREADY_ASSIGNED';
end;
$$;

create function public.get_credit_balance()
returns numeric language sql security definer set search_path = '' stable as $$
  select coalesce(sum(ct.amount),0)
  from public.credit_transactions ct
  where ct.user_id=(select auth.uid()) and ct.status='confirmed';
$$;

revoke all on function public.ensure_member_financial_foundation() from public;
revoke all on function public.claim_direct_referral(text,text,text) from public;
revoke all on function public.get_credit_balance() from public;
grant execute on function public.ensure_member_financial_foundation() to authenticated;
grant execute on function public.claim_direct_referral(text,text,text) to authenticated;
grant execute on function public.get_credit_balance() to authenticated;

comment on table public.referrals is 'Direct referral ownership only; multi-level rewards are out of scope.';
comment on table public.credit_transactions is 'Append-oriented non-cash service credit ledger; no cash withdrawal semantics.';
