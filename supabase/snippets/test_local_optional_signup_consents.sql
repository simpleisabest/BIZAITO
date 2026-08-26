-- LOCAL TEST ONLY. Every scenario is rolled back.
\set ON_ERROR_STOP on

begin;
do $$
begin
  perform set_config(
    'request.jwt.claim.sub',
    (select user_id::text from auth.identities where provider = 'google' limit 1),
    true
  );
end;
$$;
update public.profiles set account_status = 'consent_pending' where id = auth.uid();
delete from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
select public.complete_signup('google', false, false);
select
  'A_NONE' as scenario,
  count(*) = 2 as two_optional_records,
  bool_and(not agreed) as values_match,
  bool_and(document_version = 'local-test-2026-08-26') as versions_match,
  bool_and(document_id = case consent_type
    when 'email_advertising' then '10000000-0000-4000-8000-000000000003'::uuid
    when 'sms_advertising' then '10000000-0000-4000-8000-000000000004'::uuid
  end) as document_ids_match
from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
rollback;

begin;
do $$
begin
  perform set_config(
    'request.jwt.claim.sub',
    (select user_id::text from auth.identities where provider = 'google' limit 1),
    true
  );
end;
$$;
update public.profiles set account_status = 'consent_pending' where id = auth.uid();
delete from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
select public.complete_signup('google', true, false);
select
  'B_EMAIL' as scenario,
  bool_and(agreed = (consent_type = 'email_advertising')) as values_match,
  bool_and(document_version = 'local-test-2026-08-26') as versions_match
from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
rollback;

begin;
do $$
begin
  perform set_config(
    'request.jwt.claim.sub',
    (select user_id::text from auth.identities where provider = 'google' limit 1),
    true
  );
end;
$$;
update public.profiles set account_status = 'consent_pending' where id = auth.uid();
delete from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
select public.complete_signup('google', false, true);
select
  'C_SMS' as scenario,
  bool_and(agreed = (consent_type = 'sms_advertising')) as values_match,
  bool_and(document_version = 'local-test-2026-08-26') as versions_match
from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
rollback;

begin;
do $$
begin
  perform set_config(
    'request.jwt.claim.sub',
    (select user_id::text from auth.identities where provider = 'google' limit 1),
    true
  );
end;
$$;
update public.profiles set account_status = 'consent_pending' where id = auth.uid();
delete from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
select public.complete_signup('google', true, true);
select
  'D_ALL' as scenario,
  count(*) = 2 as two_optional_records,
  bool_and(agreed) as values_match,
  bool_and(document_version = 'local-test-2026-08-26') as versions_match
from public.consent_records
where user_id = auth.uid() and consent_type in ('email_advertising', 'sms_advertising');
rollback;
