-- BIZAITO shared signup consent engine migration.
-- This migration is a local/proposed schema change and must not be applied to
-- Production until the legal documents and rollout plan are approved.

alter table public.profiles
drop constraint profiles_account_status_check;

alter table public.profiles
add constraint profiles_account_status_check
check (
  account_status in (
    'consent_pending',
    'active',
    'suspended',
    'withdrawal_pending',
    'withdrawn'
  )
);

create table public.legal_documents (
  id uuid primary key default gen_random_uuid(),
  document_type text not null,
  version text not null,
  effective_date timestamptz not null,
  reconsent_required boolean not null default false,
  status text not null default 'draft',
  public_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint legal_documents_type_check
    check (
      document_type in (
        'terms',
        'privacy_required',
        'email_advertising',
        'sms_advertising'
      )
    ),
  constraint legal_documents_version_check
    check (char_length(btrim(version)) between 1 and 80),
  constraint legal_documents_status_check
    check (status in ('draft', 'legal_review', 'published', 'superseded', 'archived')),
  constraint legal_documents_public_path_check
    check (public_path like '/%'),
  constraint legal_documents_type_version_key
    unique (document_type, version)
);

create unique index legal_documents_one_published_type_idx
on public.legal_documents (document_type)
where status = 'published';

create trigger legal_documents_set_updated_at
before update on public.legal_documents
for each row
execute function public.set_current_timestamp_updated_at();

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  consent_type text not null,
  document_id uuid not null references public.legal_documents (id) on delete restrict,
  document_version text not null,
  required_or_optional text not null,
  agreed boolean not null,
  agreed_at timestamptz,
  withdrawn_at timestamptz,
  signup_provider text not null,
  context text not null,
  created_at timestamptz not null default now(),

  constraint consent_records_type_check
    check (consent_type in ('terms', 'privacy_required', 'email_advertising', 'sms_advertising')),
  constraint consent_records_requirement_check
    check (required_or_optional in ('required', 'optional')),
  constraint consent_records_provider_check
    check (signup_provider in ('email', 'google', 'kakao', 'naver', 'apple')),
  constraint consent_records_context_check
    check (context in ('signup', 'reconsent', 'settings', 'withdrawal')),
  constraint consent_records_agreement_time_check
    check (
      (agreed and agreed_at is not null)
      or (not agreed and withdrawn_at is not null)
    )
);

create index consent_records_user_type_idx
on public.consent_records (user_id, consent_type, agreed_at desc);

create unique index consent_records_active_agreement_idx
on public.consent_records (user_id, document_id, context)
where agreed and withdrawn_at is null;

alter table public.legal_documents enable row level security;
alter table public.consent_records enable row level security;

create policy legal_documents_read_published
on public.legal_documents
for select
to authenticated
using (status = 'published' and effective_date <= now());

create policy consent_records_select_own
on public.consent_records
for select
to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.begin_signup(signup_provider_value text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  expected_identity_provider text;
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if signup_provider_value not in ('email', 'google', 'kakao', 'naver', 'apple') then
    raise exception 'INVALID_PROVIDER';
  end if;

  expected_identity_provider := case
    when signup_provider_value = 'naver' then 'custom:naver'
    else signup_provider_value
  end;

  if not exists (
    select 1
    from auth.identities
    where user_id = current_user_id
      and provider = expected_identity_provider
  ) then
    raise exception 'PROVIDER_IDENTITY_REQUIRED';
  end if;

  insert into public.profiles (id, account_status)
  values (current_user_id, 'consent_pending')
  on conflict (id) do nothing;
end;
$$;

create or replace function public.get_required_consent_state()
returns table (
  account_status text,
  configuration_ready boolean,
  required_consent_current boolean,
  reconsent_required boolean
)
language sql
security definer
set search_path = ''
stable
as $$
  with current_documents as (
    select distinct on (document_type)
      id,
      document_type,
      reconsent_required
    from public.legal_documents
    where status = 'published'
      and effective_date <= now()
      and document_type in ('terms', 'privacy_required')
    order by document_type, effective_date desc, created_at desc
  ),
  member as (
    select p.account_status
    from public.profiles p
    where p.id = (select auth.uid())
  ),
  document_checks as (
    select
      d.id,
      d.document_type,
      d.reconsent_required,
      exists (
        select 1
        from public.consent_records c
        join public.legal_documents agreed_document on agreed_document.id = c.document_id
        where c.user_id = (select auth.uid())
          and c.consent_type = d.document_type
          and c.agreed
          and c.withdrawn_at is null
          and agreed_document.document_type = d.document_type
      ) as has_any_consent,
      exists (
        select 1
        from public.consent_records c
        where c.user_id = (select auth.uid())
          and c.document_id = d.id
          and c.agreed
          and c.withdrawn_at is null
      ) as has_current_consent
    from current_documents d
  )
  select
    (select m.account_status from member m),
    (select count(*) = 2 from current_documents),
    case
      when (select count(*) from current_documents) <> 2 then false
      when coalesce((select m.account_status from member m), 'consent_pending') <> 'active'
        then not exists (select 1 from document_checks where not has_current_consent)
      else not exists (
        select 1
        from document_checks
        where (reconsent_required and not has_current_consent)
           or (not reconsent_required and not has_any_consent)
      )
    end,
    exists (
      select 1
      from document_checks
      where reconsent_required and not has_current_consent
    );
$$;

create or replace function public.complete_signup(signup_provider_value text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := (select auth.uid());
  expected_identity_provider text;
  published_document_count integer;
  current_account_status text;
begin
  if current_user_id is null then
    raise exception 'AUTH_REQUIRED';
  end if;

  if signup_provider_value not in ('email', 'google', 'kakao', 'naver', 'apple') then
    raise exception 'INVALID_PROVIDER';
  end if;

  expected_identity_provider := case
    when signup_provider_value = 'naver' then 'custom:naver'
    else signup_provider_value
  end;

  if not exists (
    select 1
    from auth.identities
    where user_id = current_user_id
      and provider = expected_identity_provider
  ) then
    raise exception 'PROVIDER_IDENTITY_REQUIRED';
  end if;

  select account_status
  into current_account_status
  from public.profiles
  where id = current_user_id
  for update;

  if current_account_status in ('suspended', 'withdrawal_pending', 'withdrawn') then
    raise exception 'ACCOUNT_NOT_ACTIVATABLE';
  end if;

  select count(*)
  into published_document_count
  from public.legal_documents
  where status = 'published'
    and effective_date <= now()
    and document_type in ('terms', 'privacy_required');

  if published_document_count <> 2 then
    raise exception 'REQUIRED_DOCUMENTS_NOT_READY';
  end if;

  insert into public.consent_records (
    user_id,
    consent_type,
    document_id,
    document_version,
    required_or_optional,
    agreed,
    agreed_at,
    signup_provider,
    context
  )
  select
    current_user_id,
    document_type,
    id,
    version,
    'required',
    true,
    now(),
    signup_provider_value,
    case when current_account_status = 'active' then 'reconsent' else 'signup' end
  from public.legal_documents
  where status = 'published'
    and effective_date <= now()
    and document_type in ('terms', 'privacy_required')
    and not exists (
      select 1
      from public.consent_records existing
      where existing.user_id = current_user_id
        and existing.document_id = public.legal_documents.id
        and existing.context = case
          when current_account_status = 'active' then 'reconsent'
          else 'signup'
        end
        and existing.agreed
        and existing.withdrawn_at is null
    )
  on conflict do nothing;

  insert into public.profiles (id, account_status)
  values (current_user_id, 'active')
  on conflict (id) do update
    set account_status = 'active', updated_at = now()
    where public.profiles.account_status in ('consent_pending', 'active');
end;
$$;

revoke all on function public.begin_signup(text) from public;
revoke all on function public.get_required_consent_state() from public;
revoke all on function public.complete_signup(text) from public;

grant execute on function public.begin_signup(text) to authenticated;
grant execute on function public.get_required_consent_state() to authenticated;
grant execute on function public.complete_signup(text) to authenticated;

comment on table public.legal_documents is
  'Versioned legal document metadata. Content must pass legal review before published status.';
comment on table public.consent_records is
  'Immutable evidence of consent or withdrawal for a specific document version.';
