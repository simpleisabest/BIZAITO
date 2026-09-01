-- target-project-ref: gzmaxvukpgxkarenrdjy
-- DATA Engine P1. Clean TEST only. No backfill. Identity auto-linking remains disabled.

begin;

create table public.data_event_definitions (
  event_name text primary key,
  version smallint not null default 1 check (version > 0),
  owner_domain text not null,
  description text not null,
  consent_purpose text not null check (consent_purpose in ('ESSENTIAL','ANALYTICS','PERSONALIZATION','MARKETING','ADVERTISING')),
  authority_class text not null check (authority_class in ('BROWSER','SERVER','DOMAIN')),
  allowed_metadata_keys text[] not null default '{}',
  max_payload_bytes integer not null default 2048 check (max_payload_bytes between 2 and 4096),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint data_event_definitions_name_check check (event_name ~ '^[a-z][a-z0-9_]{2,79}$')
);

insert into public.data_event_definitions(event_name,owner_domain,description,consent_purpose,authority_class,allowed_metadata_keys) values
('signup_started','auth','Signup flow started','ESSENTIAL','BROWSER',array['provider']),
('signup_completed','auth','Required signup completed; domain-authoritative only','ESSENTIAL','SERVER',array['provider']),
('login_succeeded','auth','Login completed; domain-authoritative only','ESSENTIAL','SERVER',array['provider']),
('page_viewed','analytics','Page viewed','ANALYTICS','BROWSER',array['page_type']),
('article_viewed','news','Public article viewed','ANALYTICS','BROWSER',array['article_id']),
('cta_clicked','analytics','Conversion CTA clicked','ANALYTICS','BROWSER',array['cta_id','cta_position']),
('community_viewed','community','Community page viewed','ANALYTICS','BROWSER',array['community_post_id']),
('question_created','community','Community question created','ESSENTIAL','DOMAIN',array['community_post_id']),
('answer_created','community','Community answer created','ESSENTIAL','DOMAIN',array['community_post_id']),
('comment_created','community','Community comment created','ESSENTIAL','DOMAIN',array['community_post_id']),
('reaction_created','community','Community helpful reaction created','ANALYTICS','DOMAIN',array['community_post_id']),
('content_saved','content','Content saved by member','PERSONALIZATION','DOMAIN',array['content_type','content_id']),
('content_shared','content','Public content share initiated','ANALYTICS','BROWSER',array['content_type','content_id']),
('question_solved','community','Question marked solved','ESSENTIAL','DOMAIN',array['community_post_id'])
on conflict(event_name) do nothing;

create table public.data_analytics_sessions (
  id uuid primary key,
  anonymous_id uuid not null,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null,
  rate_window_started_at timestamptz not null default date_trunc('minute',now()),
  rate_window_count integer not null default 0 check (rate_window_count between 0 and 120),
  constraint data_analytics_sessions_expiry_check check (expires_at > created_at)
);
create index data_analytics_sessions_anonymous_idx on public.data_analytics_sessions(anonymous_id,last_seen_at desc);
create index data_analytics_sessions_user_idx on public.data_analytics_sessions(user_id,last_seen_at desc) where user_id is not null;

create table public.data_events (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique,
  event_name text not null references public.data_event_definitions(event_name) on delete restrict,
  event_version smallint not null default 1 check (event_version > 0),
  session_id uuid not null references public.data_analytics_sessions(id) on delete restrict,
  anonymous_id uuid not null,
  user_id uuid references auth.users(id) on delete set null,
  actor_type text not null check (actor_type in ('ANONYMOUS','MEMBER')),
  authority_class text not null check (authority_class in ('BROWSER','SERVER','DOMAIN')),
  occurred_at timestamptz not null,
  received_at timestamptz not null default now(),
  route_path text,
  locale text,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  constraint data_events_route_check check (route_path is null or (route_path like '/%' and route_path not like '%?%' and route_path not like '%#%' and char_length(route_path) <= 500)),
  constraint data_events_locale_check check (locale is null or locale ~ '^[a-z]{2}(-[A-Z]{2})?$'),
  constraint data_events_entity_check check ((entity_type is null) = (entity_id is null) and (entity_type is null or (char_length(entity_type) <= 50 and char_length(entity_id) <= 160))),
  constraint data_events_time_check check (occurred_at <= received_at + interval '5 minutes' and occurred_at >= received_at - interval '7 days'),
  constraint data_events_metadata_object_check check (jsonb_typeof(metadata)='object')
);
create index data_events_name_received_idx on public.data_events(event_name,received_at desc);
create index data_events_session_received_idx on public.data_events(session_id,received_at desc);
create index data_events_user_received_idx on public.data_events(user_id,received_at desc) where user_id is not null;
create index data_events_entity_received_idx on public.data_events(entity_type,entity_id,received_at desc) where entity_type is not null;

create table public.data_attribution_touchpoints (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null unique references public.data_events(event_id) on delete restrict,
  session_id uuid not null references public.data_analytics_sessions(id) on delete restrict,
  attribution_class text not null check (attribution_class in ('MARKETING','PARTNER','REFERRAL','CENTER','ORGANIZATION')),
  source text,
  medium text,
  campaign text,
  content text,
  partner_id uuid,
  referral_id uuid,
  center_id uuid,
  organization_id uuid,
  occurred_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint data_attribution_values_check check (
    char_length(coalesce(source,'')) <= 120 and char_length(coalesce(medium,'')) <= 120 and
    char_length(coalesce(campaign,'')) <= 160 and char_length(coalesce(content,'')) <= 160
  ),
  constraint data_attribution_scope_check check (
    (attribution_class='MARKETING' and partner_id is null and referral_id is null and center_id is null and organization_id is null) or
    (attribution_class='PARTNER' and partner_id is not null and referral_id is null and center_id is null and organization_id is null) or
    (attribution_class='REFERRAL' and partner_id is null and referral_id is not null and center_id is null and organization_id is null) or
    (attribution_class='CENTER' and partner_id is null and referral_id is null and center_id is not null and organization_id is null) or
    (attribution_class='ORGANIZATION' and partner_id is null and referral_id is null and center_id is null and organization_id is not null)
  )
);
create index data_attribution_session_occurred_idx on public.data_attribution_touchpoints(session_id,occurred_at desc);
create index data_attribution_class_occurred_idx on public.data_attribution_touchpoints(attribution_class,occurred_at desc);

create table public.data_identity_links (
  id uuid primary key default gen_random_uuid(),
  anonymous_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  purpose text not null,
  consent_evidence_id uuid,
  status text not null default 'DISABLED' check (status='DISABLED'),
  created_at timestamptz not null default now(),
  constraint data_identity_links_disabled_check check (false)
);
comment on table public.data_identity_links is 'Foundation only. All inserts are structurally disabled pending privacy policy approval.';

alter table public.data_event_definitions enable row level security;
alter table public.data_analytics_sessions enable row level security;
alter table public.data_events enable row level security;
alter table public.data_attribution_touchpoints enable row level security;
alter table public.data_identity_links enable row level security;

revoke all on public.data_event_definitions,public.data_analytics_sessions,public.data_events,public.data_attribution_touchpoints,public.data_identity_links from public,anon,authenticated;
grant select on public.data_event_definitions to anon,authenticated;

create policy data_event_definitions_active_read on public.data_event_definitions for select to anon,authenticated using(active);

create function public.reject_data_event_mutation()
returns trigger language plpgsql set search_path='' as $$
begin
  raise exception 'APPEND_ONLY_DATA';
end $$;

create trigger data_events_append_only before update or delete on public.data_events for each row execute function public.reject_data_event_mutation();
create trigger data_attribution_touchpoints_append_only before update or delete on public.data_attribution_touchpoints for each row execute function public.reject_data_event_mutation();

create function public.ingest_data_event(
  event_id_value uuid,
  event_name_value text,
  session_id_value uuid,
  anonymous_id_value uuid,
  occurred_at_value timestamptz,
  route_path_value text default null,
  locale_value text default null,
  entity_type_value text default null,
  entity_id_value text default null,
  metadata_value jsonb default '{}'::jsonb,
  attribution_class_value text default null,
  source_value text default null,
  medium_value text default null,
  campaign_value text default null,
  content_value text default null
) returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare
  caller_id uuid := (select auth.uid());
  definition_record public.data_event_definitions%rowtype;
  metadata_key text;
  payload_text text := coalesce(metadata_value,'{}'::jsonb)::text;
  result_id uuid;
  current_window timestamptz := date_trunc('minute',now());
begin
  if event_id_value is null or session_id_value is null or anonymous_id_value is null then raise exception 'INVALID_EVENT_IDENTITY'; end if;
  if event_name_value is null or event_name_value <> lower(event_name_value) then raise exception 'INVALID_EVENT_NAME'; end if;
  select * into definition_record from public.data_event_definitions where event_name=event_name_value and active;
  if not found then raise exception 'EVENT_NOT_ALLOWED'; end if;
  if definition_record.authority_class <> 'BROWSER' then raise exception 'SERVER_AUTHORITY_REQUIRED'; end if;
  if definition_record.consent_purpose <> 'ESSENTIAL' then raise exception 'CONSENT_NOT_WIRED'; end if;
  if jsonb_typeof(coalesce(metadata_value,'{}'::jsonb)) <> 'object' then raise exception 'INVALID_METADATA'; end if;
  if octet_length(payload_text) > definition_record.max_payload_bytes then raise exception 'PAYLOAD_TOO_LARGE'; end if;
  if payload_text ~* '"(password|access_token|refresh_token|oauth_code|cookie|authorization|email|phone|secret|service_role|card|account_number)"\s*:' then raise exception 'SENSITIVE_METADATA_KEY'; end if;
  if payload_text ~* '[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}' then raise exception 'PII_DETECTED'; end if;
  for metadata_key in select jsonb_object_keys(coalesce(metadata_value,'{}'::jsonb)) loop
    if not (metadata_key=any(definition_record.allowed_metadata_keys)) then raise exception 'METADATA_KEY_NOT_ALLOWED'; end if;
  end loop;
  if route_path_value is not null and (route_path_value not like '/%' or route_path_value like '%?%' or route_path_value like '%#%' or char_length(route_path_value)>500) then raise exception 'INVALID_ROUTE'; end if;

  insert into public.data_analytics_sessions(id,anonymous_id,user_id,expires_at,rate_window_started_at,rate_window_count)
  values(session_id_value,anonymous_id_value,caller_id,now()+interval '30 minutes',current_window,1)
  on conflict(id) do update set
    last_seen_at=now(),
    expires_at=greatest(public.data_analytics_sessions.expires_at,now()+interval '30 minutes'),
    rate_window_started_at=case when public.data_analytics_sessions.rate_window_started_at=current_window then public.data_analytics_sessions.rate_window_started_at else current_window end,
    rate_window_count=case when public.data_analytics_sessions.rate_window_started_at=current_window then public.data_analytics_sessions.rate_window_count+1 else 1 end
  where public.data_analytics_sessions.anonymous_id=excluded.anonymous_id
    and (public.data_analytics_sessions.user_id is null or public.data_analytics_sessions.user_id=caller_id);
  if not found then raise exception 'SESSION_OWNERSHIP_MISMATCH'; end if;
  if (select rate_window_count from public.data_analytics_sessions where id=session_id_value) > 60 then raise exception 'RATE_LIMITED'; end if;

  insert into public.data_events(event_id,event_name,event_version,session_id,anonymous_id,user_id,actor_type,authority_class,occurred_at,route_path,locale,entity_type,entity_id,metadata)
  values(event_id_value,event_name_value,definition_record.version,session_id_value,anonymous_id_value,caller_id,case when caller_id is null then 'ANONYMOUS' else 'MEMBER' end,'BROWSER',occurred_at_value,route_path_value,locale_value,entity_type_value,entity_id_value,coalesce(metadata_value,'{}'::jsonb))
  on conflict(event_id) do nothing returning id into result_id;
  if result_id is null then select id into result_id from public.data_events where event_id=event_id_value and session_id=session_id_value and anonymous_id=anonymous_id_value; end if;
  if result_id is null then raise exception 'IDEMPOTENCY_CONFLICT'; end if;

  if attribution_class_value is not null then
    if attribution_class_value <> 'MARKETING' then raise exception 'TRUSTED_ATTRIBUTION_REQUIRED'; end if;
    insert into public.data_attribution_touchpoints(event_id,session_id,attribution_class,source,medium,campaign,content,occurred_at)
    values(event_id_value,session_id_value,'MARKETING',nullif(btrim(source_value),''),nullif(btrim(medium_value),''),nullif(btrim(campaign_value),''),nullif(btrim(content_value),''),occurred_at_value)
    on conflict(event_id) do nothing;
  end if;
  return result_id;
end $$;

revoke all on function public.ingest_data_event(uuid,text,uuid,uuid,timestamptz,text,text,text,text,jsonb,text,text,text,text,text) from public;
grant execute on function public.ingest_data_event(uuid,text,uuid,uuid,timestamptz,text,text,text,text,jsonb,text,text,text,text,text) to anon,authenticated;

alter table public.crm_leads drop constraint if exists crm_leads_customer_id_key;
create index crm_leads_user_customer_updated_idx on public.crm_leads(user_id,customer_id,updated_at desc,id);

create or replace function public.create_sales_activity(customer_id_value uuid,event_type_code_value text,title_value text,description_value text,start_at_value timestamptz,end_at_value timestamptz default null,priority_value text default 'normal',source_value text default 'manual',next_action_value text default null,next_action_at_value timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); type_id uuid; activity_id_value uuid; lead_id_value uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if customer_id_value is not null and not exists(select 1 from public.crm_customers where id=customer_id_value and user_id=uid) then raise exception 'CUSTOMER_NOT_FOUND'; end if;
  select id into type_id from public.sales_event_types where code=upper(event_type_code_value) and status='active';
  if type_id is null then raise exception 'EVENT_TYPE_NOT_FOUND'; end if;
  select id into lead_id_value from public.crm_leads where customer_id=customer_id_value and user_id=uid order by updated_at desc,id limit 1;
  insert into public.sales_activities(user_id,customer_id,lead_id,event_type_id,title,description,start_at,end_at,priority,source,next_action,next_action_at)
  values(uid,customer_id_value,lead_id_value,type_id,btrim(title_value),nullif(btrim(description_value),''),start_at_value,end_at_value,priority_value,source_value,nullif(btrim(next_action_value),''),next_action_at_value)
  returning id into activity_id_value;
  if customer_id_value is not null and next_action_value is not null then update public.crm_customers set next_action=next_action_value,next_action_at=next_action_at_value where id=customer_id_value and user_id=uid; end if;
  return activity_id_value;
end $$;

create or replace function public.link_external_event_customer(activity_id_value uuid,customer_id_value uuid)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); lead_id_value uuid;
begin
 if uid is null then raise exception 'AUTH_REQUIRED'; end if;
 if not exists(select 1 from public.external_event_mappings where activity_id=activity_id_value and user_id=uid) then raise exception 'EXTERNAL_EVENT_NOT_FOUND'; end if;
 if customer_id_value is not null and not exists(select 1 from public.crm_customers where id=customer_id_value and user_id=uid) then raise exception 'CUSTOMER_NOT_FOUND'; end if;
 select id into lead_id_value from public.crm_leads where customer_id=customer_id_value and user_id=uid order by updated_at desc,id limit 1;
 update public.sales_activities set customer_id=customer_id_value,lead_id=lead_id_value where id=activity_id_value and user_id=uid;
end $$;

revoke all on function public.reject_data_event_mutation() from public;
revoke all on function public.create_sales_activity(uuid,text,text,text,timestamptz,timestamptz,text,text,text,timestamptz) from public;
revoke all on function public.link_external_event_customer(uuid,uuid) from public;
grant execute on function public.create_sales_activity(uuid,text,text,text,timestamptz,timestamptz,text,text,text,timestamptz) to authenticated;
grant execute on function public.link_external_event_customer(uuid,uuid) to authenticated;

comment on table public.data_events is 'Append-only observational event store. Never an Auth, financial, permission, order, or revenue source of truth.';
comment on table public.data_attribution_touchpoints is 'Attribution evidence only. Never determines commission or settlement.';

commit;
