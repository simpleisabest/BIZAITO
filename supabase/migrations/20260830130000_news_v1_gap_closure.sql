-- NEWS V1 gap closure candidate
-- NOT APPLIED | REVIEW REQUIRED | local design only

alter table if exists public.news_articles add column if not exists article_version integer not null default 1 check (article_version > 0);
alter table if exists public.news_articles add column if not exists disclosure_type text check (disclosure_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PARTNER_CONTENT'));

create table if not exists public.news_article_disclosures (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete restrict,
  reporter_id uuid not null references public.reporters(id) on delete restrict,
  content_disclosure_type text not null check (content_disclosure_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PARTNER_CONTENT')),
  compensation_received boolean not null, compensation_type text, commercial_relationship boolean not null,
  press_material_received boolean not null, affiliate_link_present boolean not null,
  declared_content_type text not null check (declared_content_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PARTNER_CONTENT')),
  commercial_risk_score integer not null default 0 check (commercial_risk_score between 0 and 100), commercial_review_status text not null default 'PENDING' check (commercial_review_status in ('PENDING','REVIEW_REQUIRED','PASS','BLOCKED')),
  policy_version text not null, declared_at timestamptz not null default now(), updated_at timestamptz not null default now(), locked_by_editor uuid references public.profiles(id) on delete set null, verified_at timestamptz, verified_by uuid references public.profiles(id) on delete set null, created_at timestamptz not null default now(), unique(article_id, declared_at)
);

create table if not exists public.news_clean_reporter_attestations (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete restrict, reporter_id uuid not null references public.reporters(id) on delete restrict,
  article_version integer not null check (article_version > 0), policy_version text not null, commercial_disclosure_confirmed boolean not null, fact_accuracy_confirmed boolean not null, source_accuracy_confirmed boolean not null, copyright_confirmed boolean not null, editorial_policy_confirmed boolean not null, accepted boolean not null default false, accepted_at timestamptz, status text not null default 'VALID' check (status in ('VALID','STALE','REVOKED')), created_at timestamptz not null default now(), unique(article_id, reporter_id, article_version, policy_version), check (not accepted or accepted_at is not null), check (not accepted or (commercial_disclosure_confirmed and fact_accuracy_confirmed and source_accuracy_confirmed and copyright_confirmed and editorial_policy_confirmed))
);

create table if not exists public.news_attributions (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete restrict, article_author_id uuid references public.profiles(id) on delete set null, anonymous_visitor_ref text, session_ref text, first_touch_reporter_id uuid references public.reporters(id) on delete set null, last_content_reporter_id uuid references public.reporters(id) on delete set null, share_referrer_id uuid, conversion_id text, conversion_type text, attribution_model_version text not null, contribution_score numeric(8,4) not null default 0 check (contribution_score >= 0), reward_status text not null default 'EVIDENCE_ONLY' check (reward_status in ('EVIDENCE_ONLY','REVIEW_REQUIRED','REWARD_HOLD')), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create index if not exists news_disclosures_article_idx on public.news_article_disclosures(article_id, created_at desc);
create index if not exists news_attestations_article_version_idx on public.news_clean_reporter_attestations(article_id, article_version, status);
create index if not exists news_attributions_article_session_idx on public.news_attributions(article_id, session_ref, created_at);

alter table public.news_article_disclosures enable row level security;
alter table public.news_clean_reporter_attestations enable row level security;
alter table public.news_attributions enable row level security;
revoke all on table public.news_article_disclosures, public.news_clean_reporter_attestations, public.news_attributions from anon, authenticated;

create policy disclosure_reporter_select on public.news_article_disclosures for select to authenticated using (reporter_id in (select id from public.reporters where profile_id = auth.uid()) or public.has_admin_permission('content.moderate'));
create policy disclosure_reporter_insert on public.news_article_disclosures for insert to authenticated with check (reporter_id in (select id from public.reporters where profile_id = auth.uid()) and locked_by_editor is null);
create policy attestation_reporter_select on public.news_clean_reporter_attestations for select to authenticated using (reporter_id in (select id from public.reporters where profile_id = auth.uid()) or public.has_admin_permission('content.moderate'));
create policy attestation_reporter_insert on public.news_clean_reporter_attestations for insert to authenticated with check (reporter_id in (select id from public.reporters where profile_id = auth.uid()) and accepted = true);
create policy attribution_owner_select on public.news_attributions for select to authenticated using (article_author_id = auth.uid() or public.has_admin_permission('data.read'));
revoke update, delete on public.news_article_disclosures, public.news_clean_reporter_attestations, public.news_attributions from anon, authenticated;

create or replace function private.submit_news_article(article_id_value uuid, expected_version integer)
returns text language plpgsql security definer set search_path = public, private as $$
declare article_row public.news_articles%rowtype; reporter_row public.reporters%rowtype;
begin
  select * into article_row from public.news_articles where id = article_id_value for update;
  if article_row.author_profile_id <> auth.uid() or article_row.article_version <> expected_version then raise exception 'submission denied'; end if;
  -- Existing reporters.verification_status contract is pending/verified/suspended/revoked.
  -- Article workflow APPROVED is intentionally a separate domain.
  select * into reporter_row from public.reporters where profile_id = auth.uid() and verification_status = 'verified';
  if reporter_row.id is null or article_row.reporter_id is distinct from reporter_row.id then raise exception 'submission denied'; end if;
  if not exists (select 1 from public.news_article_disclosures d where d.article_id = article_id_value and d.reporter_id = reporter_row.id) then raise exception 'disclosure required'; end if;
  if not exists (select 1 from public.news_clean_reporter_attestations a where a.article_id = article_id_value and a.reporter_id = reporter_row.id and a.article_version = expected_version and a.status = 'VALID' and a.accepted) then raise exception 'attestation required'; end if;
  update public.news_articles set workflow_status = 'SOURCE_CHECK', updated_at = now() where id = article_id_value and workflow_status = 'REPORTER_DRAFT';
  if not found then raise exception 'invalid workflow state'; end if;
  insert into public.news_audit_events(event_type, actor_id, actor_role, object_type, object_id, cause, previous_status, new_status, evidence, policy_version)
    values ('ARTICLE_SUBMITTED', auth.uid(), 'REPORTER', 'news_article', article_id_value, 'reporter_submission', 'REPORTER_DRAFT', 'SOURCE_CHECK', jsonb_build_object('article_version', expected_version), 'CR-2026.09.01');
  return 'SOURCE_CHECK';
end; $$;
revoke all on function private.submit_news_article(uuid, integer) from public, anon, authenticated;

create or replace function private.approve_news_article(article_id_value uuid, reason_value text default null)
returns text language plpgsql security definer set search_path = public, private as $$
declare article_row public.news_articles%rowtype;
begin
  if not public.has_admin_permission('content.moderate') then raise exception 'approval denied'; end if;
  select * into article_row from public.news_articles where id = article_id_value for update;
  if article_row.id is null or article_row.workflow_status <> 'EDITOR_REVIEW' then raise exception 'invalid approval state'; end if;
  if not exists (select 1 from public.news_article_disclosures d where d.article_id = article_id_value) then raise exception 'disclosure required'; end if;
  update public.news_article_disclosures set locked_by_editor = auth.uid(), verified_by = auth.uid(), verified_at = now(), updated_at = now()
    where id = (select d.id from public.news_article_disclosures d where d.article_id = article_id_value order by d.created_at desc limit 1);
  update public.news_articles set workflow_status = 'APPROVED', content_status = 'APPROVED', updated_at = now() where id = article_id_value;
  insert into public.news_audit_events(event_type, actor_id, actor_role, object_type, object_id, cause, previous_status, new_status, evidence, policy_version)
    values ('ARTICLE_APPROVED', auth.uid(), 'EDITOR', 'news_article', article_id_value, reason_value, 'EDITOR_REVIEW', 'APPROVED', jsonb_build_object('reason', reason_value), 'NEWS-V1');
  return 'APPROVED';
end; $$;
revoke all on function private.approve_news_article(uuid, text) from public, anon, authenticated;

create or replace function private.publish_news_article(article_id_value uuid, reason_value text default null)
returns text language plpgsql security definer set search_path = public, private as $$
declare article_row public.news_articles%rowtype; disclosure_ok boolean;
begin
  if not public.has_admin_permission('content.moderate') then raise exception 'publication denied'; end if;
  select * into article_row from public.news_articles where id = article_id_value for update;
  if article_row.id is null or article_row.workflow_status <> 'APPROVED' then raise exception 'invalid publication state'; end if;
  select exists (select 1 from public.news_article_disclosures d where d.article_id = article_id_value and d.locked_by_editor is not null) into disclosure_ok;
  if not disclosure_ok then raise exception 'disclosure verification required'; end if;
  update public.news_articles set workflow_status = 'ORIGINAL_PUBLISHED', content_status = 'PUBLISHED', published_at = coalesce(published_at, now()), updated_at = now() where id = article_id_value;
  insert into public.news_audit_events(event_type, actor_id, actor_role, object_type, object_id, cause, previous_status, new_status, evidence, policy_version)
    values ('ARTICLE_PUBLISHED', auth.uid(), 'EDITOR', 'news_article', article_id_value, reason_value, 'APPROVED', 'ORIGINAL_PUBLISHED', jsonb_build_object('reason', reason_value), 'NEWS-V1');
  return 'ORIGINAL_PUBLISHED';
end; $$;
revoke all on function private.publish_news_article(uuid, text) from public, anon, authenticated;

comment on schema public is 'NEWS V1 gap closure candidate; NOT APPLIED.';
