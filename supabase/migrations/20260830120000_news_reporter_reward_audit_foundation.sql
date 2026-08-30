-- BIZAITO NEWS / REPORTER / REWARD / AUDIT foundation
-- NOT APPLIED | REVIEW REQUIRED | local candidate only
-- Reuses public.profiles, public.centers and public.has_admin_permission.

create table if not exists public.reporters (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete restrict,
  center_id uuid references public.centers(id) on delete set null,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 120),
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','suspended','revoked')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.reporters(id) on delete restrict,
  author_profile_id uuid not null references public.profiles(id) on delete restrict,
  center_id uuid references public.centers(id) on delete set null,
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,159}$'),
  headline text not null check (char_length(btrim(headline)) between 1 and 240),
  summary text not null check (char_length(summary) <= 2000), body text not null,
  category text not null, tags text[] not null default '{}',
  original_locale text not null check (original_locale in ('ko','en','ja','zh-CN','es','de','fr','vi')),
  workflow_status text not null default 'REPORTER_DRAFT' check (workflow_status in (
    'REPORTER_DRAFT','SOURCE_CHECK','FACT_CHECK','DUPLICATE_CHECK','SEO_AEO_GEO_CHECK','EDITOR_REVIEW',
    'APPROVED','ORIGINAL_PUBLISHED','TRANSLATION_SELECTION','TRANSLATION','TRANSLATION_REVIEW',
    'GLOBAL_PUBLISHED','AD_ELIGIBILITY','PERFORMANCE_TRACKING','REPORTER_REWARD','CORRECTION_REQUIRED','ARCHIVED')),
  content_status text not null default 'DRAFT' check (content_status in ('DRAFT','APPROVED','PUBLISHED','PRIVATE','ARCHIVED')),
  ad_eligible boolean not null default false,
  ad_policy_status text not null default 'NOT_ELIGIBLE' check (ad_policy_status in ('NOT_ELIGIBLE','REVIEW_REQUIRED','ELIGIBLE','BLOCKED','DISABLED')),
  source_version integer not null default 1 check (source_version > 0),
  published_at timestamptz, archived_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint news_publication_consistency check (content_status <> 'PUBLISHED' or published_at is not null)
);

create table if not exists public.article_sources (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete cascade,
  source_type text not null check (source_type in ('official','public_data','direct_interview','company_release','primary_source','other')),
  source_url text, source_title text, verification_status text not null default 'SOURCE_REQUIRED' check (verification_status in ('SOURCE_REQUIRED','SOURCE_SUBMITTED','SOURCE_VERIFIED','SOURCE_REJECTED')),
  verified_by uuid references public.profiles(id) on delete set null, verified_at timestamptz, evidence_metadata jsonb not null default '{}',
  created_at timestamptz not null default now(), check (source_url is null or source_url ~ '^https://')
);

create table if not exists public.article_reviews (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete cascade,
  review_type text not null check (review_type in ('SOURCE','FACT','DUPLICATE','SEARCH','EDITOR','TRANSLATION','POLICY')),
  reviewer_id uuid not null references public.profiles(id) on delete restrict, decision text not null, reason text, evidence_reference text, policy_version text not null,
  reviewed_at timestamptz not null default now(), unique(article_id, review_type, reviewed_at)
);

create table if not exists public.article_translations (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete cascade,
  original_locale text not null, target_locale text not null check (target_locale in ('ko','en','ja','zh-CN','es','de','fr','vi')),
  source_version integer not null check (source_version > 0), translation_version integer not null default 1 check (translation_version > 0),
  translation_status text not null default 'NOT_STARTED' check (translation_status in ('NOT_STARTED','DRAFT','MACHINE_TRANSLATED','REVIEW_REQUIRED','REVIEWED','APPROVED','PUBLISHED','OUTDATED','REJECTED')),
  translator uuid references public.profiles(id) on delete set null, reviewer uuid references public.profiles(id) on delete set null,
  headline text, summary text, body text, approved_at timestamptz, published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(article_id, target_locale), check (target_locale <> original_locale), check (translation_status <> 'PUBLISHED' or approved_at is not null)
);

create table if not exists public.article_corrections (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete restrict,
  reason text not null, before_version integer not null, after_version integer not null, requested_by uuid not null references public.profiles(id) on delete restrict,
  reviewed_by uuid references public.profiles(id) on delete set null, corrected_at timestamptz, status text not null default 'CORRECTION_REQUIRED' check (status in ('CORRECTION_REQUIRED','EDITOR_REVIEW','CORRECTED','REPUBLISHED')),
  created_at timestamptz not null default now(), check (after_version > before_version)
);

create table if not exists public.article_metrics (
  id uuid primary key default gen_random_uuid(), article_id uuid not null references public.news_articles(id) on delete cascade,
  period daterange not null, locale text not null, country text, organic_sessions bigint not null default 0 check (organic_sessions >= 0), engagement_quality numeric(8,4), content_quality numeric(8,4), search_performance numeric(8,4), freshness numeric(8,4), policy_compliance numeric(8,4), source text not null, confirmed_at timestamptz, created_at timestamptz not null default now(), unique(article_id, period, locale, source)
);

create table if not exists public.reporter_performance (
  id uuid primary key default gen_random_uuid(), reporter_id uuid not null references public.reporters(id) on delete restrict, period daterange not null,
  grade text not null check (grade in ('STARTER','ACTIVE','PRO','EXPERT','MASTER')), grade_multiplier numeric(4,2) not null check (grade_multiplier > 0), performance_score numeric(8,4) not null check (performance_score between 0 and 100), weighted_score numeric(12,4) not null check (weighted_score >= 0), policy_version text not null, evidence_reference text, calculated_at timestamptz not null default now(), unique(reporter_id, period, policy_version)
);

create table if not exists public.reporter_reward_attributions (
  id uuid primary key default gen_random_uuid(), reporter_id uuid not null references public.reporters(id) on delete restrict, article_id uuid references public.news_articles(id) on delete restrict, period daterange not null,
  reward_pool_minor bigint not null default 0 check (reward_pool_minor >= 0), calculated_reward_minor bigint not null default 0 check (calculated_reward_minor >= 0), approved_reward_minor bigint, paid_reward_minor bigint,
  policy_mode text not null default 'PERFORMANCE_REWARD' check (policy_mode in ('PERFORMANCE_REWARD','GOOGLE_APPROVED_REVENUE_SHARE','ADSENSE_FOR_PLATFORMS')),
  reward_status text not null default 'CALCULATED' check (reward_status in ('CALCULATED','REWARD_HOLD','APPROVED','PAID')), policy_version text not null, evidence_reference text, calculated_at timestamptz not null default now(), approved_at timestamptz, approved_by uuid references public.profiles(id) on delete set null, unique(reporter_id, article_id, period, policy_version)
);

create table if not exists public.news_audit_events (
  event_id uuid primary key default gen_random_uuid(), event_type text not null, actor_id uuid references public.profiles(id) on delete set null, actor_role text, object_type text not null, object_id uuid, cause text, previous_status text, new_status text, evidence jsonb not null default '{}', policy_version text, created_at timestamptz not null default now()
);

create index if not exists news_articles_status_idx on public.news_articles(workflow_status, updated_at);
create index if not exists news_articles_public_idx on public.news_articles(original_locale, published_at) where content_status = 'PUBLISHED' and archived_at is null;
create index if not exists article_translations_lookup_idx on public.article_translations(target_locale, translation_status, article_id);
create index if not exists article_metrics_period_idx on public.article_metrics(period, article_id);
create index if not exists news_audit_object_idx on public.news_audit_events(object_type, object_id, created_at);

alter table public.reporters enable row level security;
alter table public.news_articles enable row level security;
alter table public.article_sources enable row level security;
alter table public.article_reviews enable row level security;
alter table public.article_translations enable row level security;
alter table public.article_corrections enable row level security;
alter table public.article_metrics enable row level security;
alter table public.reporter_performance enable row level security;
alter table public.reporter_reward_attributions enable row level security;
alter table public.news_audit_events enable row level security;

revoke all on table public.reporters, public.news_articles, public.article_sources, public.article_reviews, public.article_translations, public.article_corrections, public.article_metrics, public.reporter_performance, public.reporter_reward_attributions, public.news_audit_events from anon, authenticated;
grant select on public.news_articles to anon;
grant select on public.reporters, public.news_articles, public.article_sources, public.article_reviews, public.article_translations, public.article_corrections, public.article_metrics, public.reporter_performance, public.reporter_reward_attributions to authenticated;

create policy reporters_self_select on public.reporters for select to authenticated using (profile_id = auth.uid() or public.has_admin_permission('content.moderate'));
create policy news_public_select on public.news_articles for select to anon, authenticated using (content_status = 'PUBLISHED' and workflow_status in ('ORIGINAL_PUBLISHED','GLOBAL_PUBLISHED','PERFORMANCE_TRACKING','REPORTER_REWARD') and archived_at is null);
create policy news_reporter_select on public.news_articles for select to authenticated using (author_profile_id = auth.uid() or public.has_admin_permission('content.moderate'));
create policy news_reporter_insert on public.news_articles for insert to authenticated with check (author_profile_id = auth.uid() and reporter_id in (select id from public.reporters where profile_id = auth.uid()) and workflow_status = 'REPORTER_DRAFT' and content_status = 'DRAFT');
create policy news_reporter_update_draft on public.news_articles for update to authenticated using (author_profile_id = auth.uid() and workflow_status in ('REPORTER_DRAFT','SOURCE_CHECK','FACT_CHECK','DUPLICATE_CHECK','SEO_AEO_GEO_CHECK')) with check (author_profile_id = auth.uid() and reporter_id = (select id from public.reporters where profile_id = auth.uid()));
create policy news_admin_manage on public.news_articles for all to authenticated using (public.has_admin_permission('content.moderate')) with check (public.has_admin_permission('content.moderate'));
create policy source_owner_select on public.article_sources for select to authenticated using (article_id in (select id from public.news_articles where author_profile_id = auth.uid()) or public.has_admin_permission('content.moderate'));
create policy source_owner_insert on public.article_sources for insert to authenticated with check (article_id in (select id from public.news_articles where author_profile_id = auth.uid()));
create policy reviews_admin_select on public.article_reviews for select to authenticated using (reviewer_id = auth.uid() or article_id in (select id from public.news_articles where author_profile_id = auth.uid()) or public.has_admin_permission('content.moderate'));
create policy translations_public_select on public.article_translations for select to anon, authenticated using (translation_status = 'PUBLISHED' and source_version = (select source_version from public.news_articles a where a.id = article_id) and exists (select 1 from public.news_articles a where a.id = article_id and a.content_status = 'PUBLISHED' and a.archived_at is null));
create policy translations_owner_select on public.article_translations for select to authenticated using (article_id in (select id from public.news_articles where author_profile_id = auth.uid()) or public.has_admin_permission('content.moderate'));
create policy corrections_owner_insert on public.article_corrections for insert to authenticated with check (requested_by = auth.uid() and article_id in (select id from public.news_articles where author_profile_id = auth.uid()));
create policy metrics_admin_select on public.article_metrics for select to authenticated using (public.has_admin_permission('data.read') or article_id in (select id from public.news_articles where author_profile_id = auth.uid()));
create policy performance_self_select on public.reporter_performance for select to authenticated using (reporter_id in (select id from public.reporters where profile_id = auth.uid()) or public.has_admin_permission('data.read'));
create policy rewards_self_select on public.reporter_reward_attributions for select to authenticated using (reporter_id in (select id from public.reporters where profile_id = auth.uid()) or public.has_admin_permission('finance.read'));

revoke update, delete on public.article_corrections, public.news_audit_events from anon, authenticated;
revoke insert, update, delete on public.article_metrics, public.reporter_performance, public.reporter_reward_attributions, public.news_audit_events from anon, authenticated;

comment on schema public is 'NEWS migration candidate: NOT APPLIED; authoritative writes require trusted server/RPC and existing admin authorization.';
