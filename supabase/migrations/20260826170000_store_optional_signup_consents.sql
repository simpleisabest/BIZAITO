-- Store optional marketing choices without making them signup requirements.
-- LOCAL validation only. Do not apply to Production without legal approval.

alter table public.consent_records
drop constraint consent_records_agreement_time_check;

alter table public.consent_records
add constraint consent_records_agreement_time_check
check (
  (agreed and agreed_at is not null)
  or (not agreed and agreed_at is null)
);

drop function public.complete_signup(text);

create function public.complete_signup(
  signup_provider_value text,
  email_advertising_accepted boolean default false,
  sms_advertising_accepted boolean default false
)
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
    'optional',
    case document_type
      when 'email_advertising' then email_advertising_accepted
      when 'sms_advertising' then sms_advertising_accepted
    end,
    case
      when document_type = 'email_advertising' and email_advertising_accepted then now()
      when document_type = 'sms_advertising' and sms_advertising_accepted then now()
      else null
    end,
    signup_provider_value,
    'signup'
  from public.legal_documents
  where status = 'published'
    and effective_date <= now()
    and document_type in ('email_advertising', 'sms_advertising')
    and current_account_status <> 'active'
    and not exists (
      select 1
      from public.consent_records existing
      where existing.user_id = current_user_id
        and existing.document_id = public.legal_documents.id
        and existing.context = 'signup'
    )
  on conflict do nothing;

  insert into public.profiles (id, account_status)
  values (current_user_id, 'active')
  on conflict (id) do update
    set account_status = 'active', updated_at = now()
    where public.profiles.account_status in ('consent_pending', 'active');
end;
$$;

revoke all on function public.complete_signup(text, boolean, boolean) from public;
grant execute on function public.complete_signup(text, boolean, boolean) to authenticated;
