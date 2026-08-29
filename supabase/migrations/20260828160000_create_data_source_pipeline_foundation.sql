-- DATA Source Pipeline Foundation.
-- No external source is seeded. API credentials remain server-side only.

create table public.data_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider text not null,
  adapter_key text not null unique,
  source_type text not null,
  source_url text not null,
  api_url text,
  country text not null,
  language text not null,
  license_type text not null,
  license_url text,
  usage_rights text not null,
  collection_method text not null,
  collection_status text not null default 'draft',
  last_collected_at timestamptz,
  last_verified_at timestamptz,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint data_sources_collection_status_check
    check (collection_status in ('draft','review_required','approved','paused','blocked')),
  constraint data_sources_text_check check (
    char_length(btrim(name)) between 1 and 200
    and char_length(btrim(provider)) between 1 and 200
    and adapter_key ~ '^[a-z][a-z0-9_]{2,79}$'
    and char_length(btrim(source_url)) between 1 and 2048
  )
);

create trigger data_sources_set_updated_at
before update on public.data_sources
for each row execute function public.set_current_timestamp_updated_at();

create table public.data_raw_records (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.data_sources (id) on delete restrict,
  external_id text,
  raw_payload jsonb not null,
  source_updated_at timestamptz,
  collected_at timestamptz not null default now(),
  content_hash text not null,
  created_at timestamptz not null default now(),
  constraint data_raw_records_id_source_key unique (id, source_id),
  constraint data_raw_records_content_hash_check check (content_hash ~ '^[a-f0-9]{64}$')
);

create index data_raw_records_source_external_idx
on public.data_raw_records (source_id, external_id)
where external_id is not null;

create unique index data_raw_records_source_hash_key
on public.data_raw_records (source_id, content_hash);

create index data_raw_records_collected_idx
on public.data_raw_records (source_id, collected_at desc);

create table public.data_records (
  id uuid primary key default gen_random_uuid(),
  source_id uuid not null references public.data_sources (id) on delete restrict,
  source_record_id uuid not null unique,
  title text not null,
  description text not null default '',
  organization text not null default '',
  website text,
  country text not null,
  region text not null default '',
  language text not null,
  data_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  normalized_at timestamptz not null,
  primary_category text not null,
  secondary_categories text[] not null default '{}',
  tags text[] not null default '{}',
  classification_method text not null,
  classification_confidence numeric(4,3) not null,
  classified_at timestamptz not null,
  contains_contact_data boolean not null default false,
  contains_personal_data boolean not null default false,
  compliance_status text not null default 'pending_review',
  marketing_usage_status text not null default 'usage_review_required',
  quality_status text not null default 'unverified',
  quality_score numeric(5,2),
  publication_status text not null default 'draft',
  visibility text not null default 'private',
  access_level text not null default 'admin',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint data_records_primary_category_check check (
    primary_category in ('company','product','service','professional','public','market','ai_it','marketing')
  ),
  constraint data_records_secondary_categories_check check (
    secondary_categories <@ array['company','product','service','professional','public','market','ai_it','marketing']::text[]
  ),
  constraint data_records_confidence_check check (
    classification_confidence between 0 and 1
  ),
  constraint data_records_compliance_check check (
    compliance_status in ('pending_review','usage_review_required','cleared','restricted')
  ),
  constraint data_records_marketing_usage_check check (
    marketing_usage_status in ('collected','verified','usage_review_required','marketing_allowed','marketing_restricted')
  ),
  constraint data_records_quality_check check (
    quality_status in ('verified','reviewed','unverified','outdated')
    and (quality_score is null or quality_score between 0 and 100)
  ),
  constraint data_records_publication_check check (
    publication_status in ('draft','review_required','published','archived')
    and visibility in ('public','member','private','unlisted')
    and access_level in ('public','member','pro','paid','admin')
  ),
  constraint data_records_raw_source_fk
    foreign key (source_record_id, source_id)
    references public.data_raw_records (id, source_id)
    on delete restrict
);

create trigger data_records_set_updated_at
before update on public.data_records
for each row execute function public.set_current_timestamp_updated_at();

create index data_records_discovery_idx
on public.data_records (primary_category, publication_status, visibility, updated_at desc);

alter table public.data_sources enable row level security;
alter table public.data_raw_records enable row level security;
alter table public.data_records enable row level security;

revoke all on public.data_sources from public, anon, authenticated;
revoke all on public.data_raw_records from public, anon, authenticated;
revoke all on public.data_records from public, anon, authenticated;

-- Public clients receive only reviewed catalog metadata. Operational adapter/API
-- fields remain server-only even when a source row is approved.
grant select (
  id,
  name,
  provider,
  source_type,
  source_url,
  country,
  language,
  license_type,
  license_url,
  usage_rights,
  collection_status,
  last_verified_at,
  is_active,
  created_at,
  updated_at
) on public.data_sources to anon, authenticated;

-- Arbitrary normalized metadata remains private until it has a dedicated,
-- reviewed public projection. RLS below still controls which rows are visible.
grant select (
  id,
  source_id,
  title,
  description,
  organization,
  website,
  country,
  region,
  language,
  data_type,
  normalized_at,
  primary_category,
  secondary_categories,
  tags,
  classification_method,
  classification_confidence,
  classified_at,
  quality_status,
  quality_score,
  created_at,
  updated_at
) on public.data_records to anon, authenticated;

create policy data_sources_select_approved
on public.data_sources for select to anon, authenticated
using (is_active and collection_status = 'approved');

create policy data_records_select_safe_public
on public.data_records for select to anon, authenticated
using (
  publication_status = 'published'
  and visibility = 'public'
  and access_level = 'public'
  and compliance_status = 'cleared'
  and not contains_contact_data
  and not contains_personal_data
  and exists (
    select 1 from public.data_sources source
    where source.id = source_id
      and source.is_active
      and source.collection_status = 'approved'
  )
);

comment on table public.data_sources is
  'Reviewed DATA source registry. Credentials and API secrets must never be stored here.';
comment on table public.data_raw_records is
  'Private source payload boundary. No anon or authenticated read policy.';
comment on table public.data_records is
  'Normalized and classified records; public reads require explicit publication and compliance clearance.';
