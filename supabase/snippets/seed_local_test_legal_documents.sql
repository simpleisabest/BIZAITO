-- LOCAL TEST ONLY. Do not execute against a linked or Production database.
-- These records make the existing Consent Gate testable while the legal copy
-- remains explicitly marked as requiring legal review in the application UI.

insert into public.legal_documents (
  id,
  document_type,
  version,
  effective_date,
  reconsent_required,
  status,
  public_path
)
values
  (
    '10000000-0000-4000-8000-000000000001',
    'terms',
    'local-test-2026-08-26',
    '2026-08-26 00:00:00+09',
    false,
    'published',
    '/legal#terms'
  ),
  (
    '10000000-0000-4000-8000-000000000002',
    'privacy_required',
    'local-test-2026-08-26',
    '2026-08-26 00:00:00+09',
    false,
    'published',
    '/legal#privacy-consent'
  ),
  (
    '10000000-0000-4000-8000-000000000003',
    'email_advertising',
    'local-test-2026-08-26',
    '2026-08-26 00:00:00+09',
    false,
    'published',
    '/legal#marketing-email'
  ),
  (
    '10000000-0000-4000-8000-000000000004',
    'sms_advertising',
    'local-test-2026-08-26',
    '2026-08-26 00:00:00+09',
    false,
    'published',
    '/legal#marketing-sms'
  )
on conflict (document_type, version) do update
set
  effective_date = excluded.effective_date,
  reconsent_required = excluded.reconsent_required,
  status = excluded.status,
  public_path = excluded.public_path;
