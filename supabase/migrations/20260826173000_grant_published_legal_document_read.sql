-- Allow authenticated users to exercise the existing published-document RLS policy.
-- No anonymous or write privileges are granted.

grant select on table public.legal_documents to authenticated;
