-- BIZAITO External Calendar Connector Core. Local validation only.

alter table public.sales_activities drop constraint sales_activities_source_check;
alter table public.sales_activities add constraint sales_activities_source_check
  check (source in ('manual','crm','calendar','external_calendar','system','ai_suggestion','referral','credit','project','academy'));
alter table public.activity_reminders drop constraint activity_reminders_offset_check;
alter table public.activity_reminders add constraint activity_reminders_offset_check check (offset_minutes between 0 and 40320);

create table public.calendar_connector_registry (
  provider text primary key,
  name text not null,
  availability text not null,
  supports_read boolean not null default false,
  supports_write boolean not null default false,
  supports_two_way boolean not null default false,
  implementation_note text,
  constraint calendar_connector_provider_check check (provider in ('google','microsoft','ics','apple','naver')),
  constraint calendar_connector_availability_check check (availability in ('available','foundation','research_required','not_supported'))
);
insert into public.calendar_connector_registry(provider,name,availability,supports_read,supports_write,supports_two_way,implementation_note) values
('google','Google Calendar','available',true,false,false,'Separate explicit Calendar OAuth; read-only v1'),
('microsoft','Microsoft Outlook Calendar','foundation',false,false,false,'Connector interface only'),
('ics','ICS Calendar','foundation',false,false,false,'URL subscription/import requires SSRF-safe fetcher'),
('apple','Apple / iCloud','research_required',false,false,false,'Do not assume Google-style OAuth'),
('naver','Naver Calendar','research_required',false,false,false,'Official API support must be verified')
on conflict(provider) do update set name=excluded.name,availability=excluded.availability,supports_read=excluded.supports_read,supports_write=excluded.supports_write,supports_two_way=excluded.supports_two_way,implementation_note=excluded.implementation_note;

create table public.calendar_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null references public.calendar_connector_registry(provider) on delete restrict,
  provider_account_id text,
  provider_account_label text,
  status text not null default 'not_connected',
  sync_mode text not null default 'read_only',
  scopes text[] not null default '{}',
  encrypted_access_token text,
  encrypted_refresh_token text,
  token_expires_at timestamptz,
  refresh_state text not null default 'missing',
  last_synced_at timestamptz,
  last_error_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint calendar_connections_user_provider_key unique(user_id,provider),
  constraint calendar_connections_status_check check (status in ('not_connected','connecting','connected','token_expired','permission_required','error','not_supported')),
  constraint calendar_connections_sync_mode_check check (sync_mode in ('read_only','push_only','two_way')),
  constraint calendar_connections_refresh_state_check check (refresh_state in ('available','missing','revoked','error'))
);
create trigger calendar_connections_set_updated_at before update on public.calendar_connections for each row execute function public.set_current_timestamp_updated_at();

create table public.external_calendars (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  connection_id uuid not null references public.calendar_connections(id) on delete cascade,
  external_calendar_id text not null,
  name text not null,
  description text,
  timezone text,
  access_role text,
  is_primary boolean not null default false,
  selected_for_sync boolean not null default false,
  sync_token text,
  etag text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint external_calendars_connection_external_key unique(connection_id,external_calendar_id)
);
create trigger external_calendars_set_updated_at before update on public.external_calendars for each row execute function public.set_current_timestamp_updated_at();

create table public.external_event_mappings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  connection_id uuid not null references public.calendar_connections(id) on delete cascade,
  external_calendar_record_id uuid not null references public.external_calendars(id) on delete cascade,
  activity_id uuid not null unique references public.sales_activities(id) on delete cascade,
  external_event_id text not null,
  external_provider text not null,
  sync_status text not null default 'synced',
  external_updated_at timestamptz,
  last_synced_at timestamptz not null default now(),
  etag text,
  location text,
  attendee_summary jsonb not null default '[]',
  provider_reminders jsonb,
  html_link text,
  constraint external_event_mapping_unique unique(connection_id,external_calendar_record_id,external_event_id),
  constraint external_event_provider_check check (external_provider in ('google','microsoft','ics','apple','naver')),
  constraint external_event_sync_status_check check (sync_status in ('pending','synced','conflict','deleted_external','error')),
  constraint external_event_link_check check (html_link is null or html_link like 'https://%')
);
create index external_event_mappings_user_sync_idx on public.external_event_mappings(user_id,last_synced_at desc);

create table public.calendar_connector_audit (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  connection_id uuid references public.calendar_connections(id) on delete set null,
  provider text not null,
  action text not null,
  outcome text not null,
  error_code text,
  metadata jsonb not null default '{}',
  occurred_at timestamptz not null default now(),
  constraint calendar_connector_audit_outcome_check check (outcome in ('success','failure','cancelled'))
);

alter table public.calendar_connector_registry enable row level security;
alter table public.calendar_connections enable row level security;
alter table public.external_calendars enable row level security;
alter table public.external_event_mappings enable row level security;
alter table public.calendar_connector_audit enable row level security;

create policy calendar_connector_registry_read on public.calendar_connector_registry for select to authenticated using(true);
create policy calendar_connections_read_own on public.calendar_connections for select to authenticated using(user_id=(select auth.uid()));
create policy external_calendars_read_own on public.external_calendars for select to authenticated using(user_id=(select auth.uid()));
create policy external_event_mappings_read_own on public.external_event_mappings for select to authenticated using(user_id=(select auth.uid()));
create policy calendar_connector_audit_read_own on public.calendar_connector_audit for select to authenticated using(user_id=(select auth.uid()));

revoke all on public.calendar_connector_registry,public.calendar_connections,public.external_calendars,public.external_event_mappings,public.calendar_connector_audit from anon,authenticated;
grant select on public.calendar_connector_registry,public.external_calendars,public.external_event_mappings,public.calendar_connector_audit to authenticated;

create function public.get_calendar_connection_statuses()
returns table(connection_id uuid,provider text,status text,sync_mode text,scopes text[],token_expires_at timestamptz,refresh_state text,last_synced_at timestamptz,last_error_code text)
language sql security definer set search_path='' stable as $$
  select c.id,r.provider,coalesce(c.status,case when r.availability='research_required' then 'not_supported' else 'not_connected' end),coalesce(c.sync_mode,'read_only'),coalesce(c.scopes,'{}'),c.token_expires_at,coalesce(c.refresh_state,'missing'),c.last_synced_at,c.last_error_code
  from public.calendar_connector_registry r left join public.calendar_connections c on c.provider=r.provider and c.user_id=(select auth.uid()) order by case r.provider when 'google' then 1 when 'microsoft' then 2 when 'ics' then 3 when 'apple' then 4 else 5 end
$$;

create function public.store_google_calendar_connection(access_token_value text,refresh_token_value text,scopes_value text[],expires_at_value timestamptz,account_id_value text default null,account_label_value text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); result_id uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if access_token_value is null or access_token_value='' then raise exception 'ENCRYPTED_TOKEN_REQUIRED'; end if;
  insert into public.calendar_connections(user_id,provider,provider_account_id,provider_account_label,status,sync_mode,scopes,encrypted_access_token,encrypted_refresh_token,token_expires_at,refresh_state,last_error_code)
  values(uid,'google',account_id_value,account_label_value,'connected','read_only',scopes_value,access_token_value,refresh_token_value,expires_at_value,case when refresh_token_value is null then 'missing' else 'available' end,null)
  on conflict(user_id,provider) do update set provider_account_id=excluded.provider_account_id,provider_account_label=excluded.provider_account_label,status='connected',sync_mode='read_only',scopes=excluded.scopes,encrypted_access_token=excluded.encrypted_access_token,encrypted_refresh_token=coalesce(excluded.encrypted_refresh_token,calendar_connections.encrypted_refresh_token),token_expires_at=excluded.token_expires_at,refresh_state=case when coalesce(excluded.encrypted_refresh_token,calendar_connections.encrypted_refresh_token) is null then 'missing' else 'available' end,last_error_code=null
  returning id into result_id;
  insert into public.calendar_connector_audit(user_id,connection_id,provider,action,outcome) values(uid,result_id,'google','connect','success');
  return result_id;
end $$;

create function public.get_google_calendar_token_ciphertext()
returns table(connection_id uuid,encrypted_access_token text,encrypted_refresh_token text,token_expires_at timestamptz,refresh_state text,status text,scopes text[])
language sql security definer set search_path='' stable as $$
 select id,encrypted_access_token,encrypted_refresh_token,token_expires_at,refresh_state,status,scopes from public.calendar_connections where user_id=(select auth.uid()) and provider='google'
$$;

create function public.replace_external_calendars(connection_id_value uuid,calendars_value jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); item jsonb;
begin
 if uid is null then raise exception 'AUTH_REQUIRED'; end if;
 if not exists(select 1 from public.calendar_connections where id=connection_id_value and user_id=uid and provider='google') then raise exception 'CONNECTION_NOT_FOUND'; end if;
 for item in select value from jsonb_array_elements(calendars_value) loop
   insert into public.external_calendars(user_id,connection_id,external_calendar_id,name,description,timezone,access_role,is_primary,etag)
   values(uid,connection_id_value,item->>'id',coalesce(item->>'summary','Untitled calendar'),item->>'description',item->>'timeZone',item->>'accessRole',coalesce((item->>'primary')::boolean,false),item->>'etag')
   on conflict(connection_id,external_calendar_id) do update set name=excluded.name,description=excluded.description,timezone=excluded.timezone,access_role=excluded.access_role,is_primary=excluded.is_primary,etag=excluded.etag;
 end loop;
end $$;

create function public.set_external_calendar_selected(calendar_record_id_value uuid,selected_value boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
 update public.external_calendars set selected_for_sync=selected_value where id=calendar_record_id_value and user_id=(select auth.uid());
 if not found then raise exception 'CALENDAR_NOT_FOUND'; end if;
end $$;

create function public.import_google_calendar_event(calendar_record_id_value uuid,external_event_id_value text,title_value text,description_value text,start_at_value timestamptz,end_at_value timestamptz,external_updated_at_value timestamptz,etag_value text,location_value text,attendee_summary_value jsonb,provider_reminders_value jsonb,html_link_value text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); connection_id_value uuid; activity_id_value uuid; event_type_id_value uuid;
begin
 if uid is null then raise exception 'AUTH_REQUIRED'; end if;
 select connection_id into connection_id_value from public.external_calendars where id=calendar_record_id_value and user_id=uid and selected_for_sync=true;
 if connection_id_value is null then raise exception 'CALENDAR_NOT_SELECTED'; end if;
 select activity_id into activity_id_value from public.external_event_mappings where connection_id=connection_id_value and external_calendar_record_id=calendar_record_id_value and external_event_id=external_event_id_value and user_id=uid;
 select id into event_type_id_value from public.sales_event_types where code='MEETING';
 if activity_id_value is null then
   insert into public.sales_activities(user_id,event_type_id,title,description,start_at,end_at,status,source)
   values(uid,event_type_id_value,coalesce(nullif(btrim(title_value),''),'Google Calendar event'),nullif(btrim(description_value),''),start_at_value,end_at_value,'scheduled','external_calendar') returning id into activity_id_value;
   insert into public.external_event_mappings(user_id,connection_id,external_calendar_record_id,activity_id,external_event_id,external_provider,external_updated_at,etag,location,attendee_summary,provider_reminders,html_link)
   values(uid,connection_id_value,calendar_record_id_value,activity_id_value,external_event_id_value,'google',external_updated_at_value,etag_value,location_value,coalesce(attendee_summary_value,'[]'),provider_reminders_value,html_link_value);
 else
   update public.sales_activities set title=coalesce(nullif(btrim(title_value),''),'Google Calendar event'),description=nullif(btrim(description_value),''),start_at=start_at_value,end_at=end_at_value where id=activity_id_value and user_id=uid;
   update public.external_event_mappings set sync_status='synced',external_updated_at=external_updated_at_value,last_synced_at=now(),etag=etag_value,location=location_value,attendee_summary=coalesce(attendee_summary_value,'[]'),provider_reminders=provider_reminders_value,html_link=html_link_value where activity_id=activity_id_value and user_id=uid;
 end if;
 return activity_id_value;
end $$;

create function public.link_external_event_customer(activity_id_value uuid,customer_id_value uuid)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); lead_id_value uuid;
begin
 if not exists(select 1 from public.external_event_mappings where activity_id=activity_id_value and user_id=uid) then raise exception 'EXTERNAL_EVENT_NOT_FOUND'; end if;
 if customer_id_value is not null and not exists(select 1 from public.crm_customers where id=customer_id_value and user_id=uid) then raise exception 'CUSTOMER_NOT_FOUND'; end if;
 select id into lead_id_value from public.crm_leads where customer_id=customer_id_value and user_id=uid;
 update public.sales_activities set customer_id=customer_id_value,lead_id=lead_id_value where id=activity_id_value and user_id=uid;
end $$;

create function public.disconnect_calendar_connection(provider_value text)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); result_id uuid;
begin
 update public.calendar_connections set status='not_connected',encrypted_access_token=null,encrypted_refresh_token=null,token_expires_at=null,refresh_state='revoked',last_error_code=null where user_id=uid and provider=provider_value returning id into result_id;
 if result_id is null then raise exception 'CONNECTION_NOT_FOUND'; end if;
 update public.external_calendars set selected_for_sync=false where connection_id=result_id and user_id=uid;
 insert into public.calendar_connector_audit(user_id,connection_id,provider,action,outcome) values(uid,result_id,provider_value,'disconnect','success');
end $$;

create function public.set_calendar_connection_status(provider_value text,status_value text,error_code_value text default null)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid());
begin
 if uid is null then raise exception 'AUTH_REQUIRED'; end if;
 if status_value not in ('not_connected','connecting','connected','token_expired','permission_required','error','not_supported') then raise exception 'INVALID_CONNECTION_STATUS'; end if;
 update public.calendar_connections set status=status_value,last_error_code=nullif(btrim(error_code_value),'') where user_id=uid and provider=provider_value;
 if found then insert into public.calendar_connector_audit(user_id,connection_id,provider,action,outcome,error_code) select uid,id,provider_value,'status_change',case when status_value in ('error','token_expired','permission_required') then 'failure' else 'success' end,nullif(btrim(error_code_value),'') from public.calendar_connections where user_id=uid and provider=provider_value; end if;
end $$;

create function public.enable_external_event_reminder(activity_id_value uuid,offset_minutes_value integer)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); start_value timestamptz;
begin
 if offset_minutes_value not between 0 and 40320 then raise exception 'INVALID_REMINDER_OFFSET'; end if;
 select a.start_at into start_value from public.sales_activities a join public.external_event_mappings m on m.activity_id=a.id and m.user_id=uid where a.id=activity_id_value and a.user_id=uid;
 if start_value is null then raise exception 'EXTERNAL_EVENT_NOT_FOUND'; end if;
 insert into public.activity_reminders(user_id,activity_id,channel,offset_minutes,remind_at,status)
 values(uid,activity_id_value,'in_app',offset_minutes_value,start_value-make_interval(mins=>offset_minutes_value),'pending')
 on conflict(activity_id,channel,remind_at) do nothing;
end $$;

revoke all on function public.get_calendar_connection_statuses() from public;
revoke all on function public.store_google_calendar_connection(text,text,text[],timestamptz,text,text) from public;
revoke all on function public.get_google_calendar_token_ciphertext() from public;
revoke all on function public.replace_external_calendars(uuid,jsonb) from public;
revoke all on function public.set_external_calendar_selected(uuid,boolean) from public;
revoke all on function public.import_google_calendar_event(uuid,text,text,text,timestamptz,timestamptz,timestamptz,text,text,jsonb,jsonb,text) from public;
revoke all on function public.link_external_event_customer(uuid,uuid) from public;
revoke all on function public.disconnect_calendar_connection(text) from public;
revoke all on function public.set_calendar_connection_status(text,text,text) from public;
revoke all on function public.enable_external_event_reminder(uuid,integer) from public;
grant execute on function public.get_calendar_connection_statuses() to authenticated;
grant execute on function public.store_google_calendar_connection(text,text,text[],timestamptz,text,text) to authenticated;
grant execute on function public.get_google_calendar_token_ciphertext() to authenticated;
grant execute on function public.replace_external_calendars(uuid,jsonb) to authenticated;
grant execute on function public.set_external_calendar_selected(uuid,boolean) to authenticated;
grant execute on function public.import_google_calendar_event(uuid,text,text,text,timestamptz,timestamptz,timestamptz,text,text,jsonb,jsonb,text) to authenticated;
grant execute on function public.link_external_event_customer(uuid,uuid) to authenticated;
grant execute on function public.disconnect_calendar_connection(text) to authenticated;
grant execute on function public.set_calendar_connection_status(text,text,text) to authenticated;
grant execute on function public.enable_external_event_reminder(uuid,integer) to authenticated;

comment on table public.calendar_connections is 'Encrypted connector tokens. No authenticated table SELECT grant; safe status is exposed through RPC.';
comment on table public.external_event_mappings is 'External identity and provider metadata mapped to the single Unified Activity record.';
