-- BIZAITO Customer Communication & Greeting Automation foundation.
-- Local validation only. Provider delivery and Production rollout are not authorized.

alter table public.crm_contact_permissions drop constraint crm_contact_permissions_channel_check;
alter table public.crm_contact_permissions add constraint crm_contact_permissions_channel_check
  check (channel in ('call','email','sms','in_app','web_push','pwa_push','other'));
alter table public.crm_contact_permissions drop constraint crm_contact_permissions_status_check;
alter table public.crm_contact_permissions add constraint crm_contact_permissions_status_check
  check (permission_status in ('unknown','allowed','denied','withdrawn','blocked'));

create table public.communication_channels (
  code text primary key,
  name text not null,
  provider_status text not null default 'not_configured',
  status text not null default 'active',
  constraint communication_channels_code_check check (code in ('IN_APP','WEB_PUSH','PWA_PUSH','EMAIL','SMS')),
  constraint communication_channels_provider_check check (provider_status in ('not_configured','configured','disabled')),
  constraint communication_channels_status_check check (status in ('active','inactive'))
);
insert into public.communication_channels(code,name) values
('IN_APP','In-app'),('WEB_PUSH','Web push'),('PWA_PUSH','PWA push'),('EMAIL','Email'),('SMS','SMS')
on conflict(code) do nothing;

create table public.crm_customer_dates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.crm_customers(id) on delete cascade,
  date_type text not null,
  event_date date not null,
  label text,
  repeats_annually boolean not null default false,
  source_activity_id uuid references public.sales_activities(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint crm_customer_dates_type_check check (date_type in ('birthday','customer_joined','first_consultation','contract','purchase','vehicle_delivery','project_completed','custom')),
  constraint crm_customer_dates_customer_type_date_key unique(customer_id,date_type,event_date)
);

create table public.customer_groups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  group_type text not null default 'static',
  filter_definition jsonb not null default '{}'::jsonb,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint customer_groups_user_name_key unique(user_id,name),
  constraint customer_groups_name_check check (char_length(btrim(name)) between 1 and 100),
  constraint customer_groups_type_check check (group_type in ('static','dynamic')),
  constraint customer_groups_status_check check (status in ('active','archived'))
);
create trigger customer_groups_set_updated_at before update on public.customer_groups for each row execute function public.set_current_timestamp_updated_at();

create table public.customer_group_members (
  group_id uuid not null references public.customer_groups(id) on delete cascade,
  customer_id uuid not null references public.crm_customers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key(group_id,customer_id)
);

create table public.communication_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  category text not null,
  channel text not null references public.communication_channels(code) on delete restrict,
  subject text,
  body text not null,
  allowed_variables text[] not null default '{}',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint communication_templates_name_check check (char_length(btrim(name)) between 1 and 120),
  constraint communication_templates_body_check check (char_length(btrim(body)) between 1 and 10000),
  constraint communication_templates_status_check check (status in ('active','archived'))
);
create trigger communication_templates_set_updated_at before update on public.communication_templates for each row execute function public.set_current_timestamp_updated_at();

create table public.communication_policies (
  user_id uuid primary key references auth.users(id) on delete cascade,
  quiet_hours_start time,
  quiet_hours_end time,
  timezone text not null default 'Asia/Seoul',
  daily_cap integer,
  weekly_cap integer,
  monthly_cap integer,
  updated_at timestamptz not null default now(),
  constraint communication_policy_daily_cap_check check (daily_cap is null or daily_cap > 0),
  constraint communication_policy_weekly_cap_check check (weekly_cap is null or weekly_cap > 0),
  constraint communication_policy_monthly_cap_check check (monthly_cap is null or monthly_cap > 0)
);
create trigger communication_policies_set_updated_at before update on public.communication_policies for each row execute function public.set_current_timestamp_updated_at();

create table public.communication_campaigns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  channel text not null references public.communication_channels(code) on delete restrict,
  template_id uuid references public.communication_templates(id) on delete set null,
  audience_type text not null,
  group_id uuid references public.customer_groups(id) on delete set null,
  subject text,
  body text not null,
  scheduled_at timestamptz,
  status text not null default 'draft',
  campaign_kind text not null default 'manual',
  idempotency_key text not null,
  calendar_activity_id uuid references public.sales_activities(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint communication_campaigns_user_idempotency_key unique(user_id,idempotency_key),
  constraint communication_campaigns_name_check check (char_length(btrim(name)) between 1 and 160),
  constraint communication_campaigns_body_check check (char_length(btrim(body)) between 1 and 10000),
  constraint communication_campaigns_audience_check check (audience_type in ('individual','selected','group','segment','all_allowed')),
  constraint communication_campaigns_status_check check (status in ('draft','scheduled','queued','sent','delivered','failed','cancelled')),
  constraint communication_campaigns_kind_check check (campaign_kind in ('manual','birthday','anniversary','seasonal','morning','event'))
);
create index communication_campaigns_user_schedule_idx on public.communication_campaigns(user_id,scheduled_at);
create trigger communication_campaigns_set_updated_at before update on public.communication_campaigns for each row execute function public.set_current_timestamp_updated_at();

create table public.communication_recipients (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.communication_campaigns(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.crm_customers(id) on delete cascade,
  channel text not null references public.communication_channels(code) on delete restrict,
  permission_snapshot jsonb not null,
  status text not null,
  idempotency_key text not null,
  scheduled_at timestamptz,
  attempted_at timestamptz,
  delivered_at timestamptz,
  failure_code text,
  activity_id uuid references public.sales_activities(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint communication_recipients_campaign_customer_key unique(campaign_id,customer_id,channel),
  constraint communication_recipients_user_idempotency_key unique(user_id,idempotency_key),
  constraint communication_recipients_status_check check (status in ('draft','scheduled','queued','sent','delivered','failed','cancelled','skipped_permission','skipped_frequency','skipped_quiet_hours'))
);
create index communication_recipients_customer_created_idx on public.communication_recipients(customer_id,created_at desc);

create table public.communication_automation_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  trigger_type text not null,
  trigger_config jsonb not null default '{}'::jsonb,
  condition_config jsonb not null default '{}'::jsonb,
  audience_type text not null,
  group_id uuid references public.customer_groups(id) on delete set null,
  channel text not null references public.communication_channels(code) on delete restrict,
  template_id uuid not null references public.communication_templates(id) on delete restrict,
  permission_requirement text not null default 'allowed',
  frequency_policy jsonb not null default '{}'::jsonb,
  next_run_at timestamptz,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint communication_automation_trigger_check check (trigger_type in ('birthday','anniversary','seasonal','weekly','monthly','event_relative','custom_date')),
  constraint communication_automation_audience_check check (audience_type in ('individual','selected','group','segment','all_allowed')),
  constraint communication_automation_permission_check check (permission_requirement = 'allowed'),
  constraint communication_automation_status_check check (status in ('draft','active','paused','archived'))
);
create trigger communication_automation_rules_set_updated_at before update on public.communication_automation_rules for each row execute function public.set_current_timestamp_updated_at();

alter table public.communication_channels enable row level security;
alter table public.crm_customer_dates enable row level security;
alter table public.customer_groups enable row level security;
alter table public.customer_group_members enable row level security;
alter table public.communication_templates enable row level security;
alter table public.communication_policies enable row level security;
alter table public.communication_campaigns enable row level security;
alter table public.communication_recipients enable row level security;
alter table public.communication_automation_rules enable row level security;

create policy communication_channels_read_active on public.communication_channels for select to authenticated using(status='active');
create policy crm_customer_dates_read_own on public.crm_customer_dates for select to authenticated using(user_id=(select auth.uid()));
create policy customer_groups_read_own on public.customer_groups for select to authenticated using(user_id=(select auth.uid()));
create policy customer_group_members_read_own on public.customer_group_members for select to authenticated using(user_id=(select auth.uid()));
create policy communication_templates_read_own on public.communication_templates for select to authenticated using(user_id=(select auth.uid()));
create policy communication_policies_read_own on public.communication_policies for select to authenticated using(user_id=(select auth.uid()));
create policy communication_campaigns_read_own on public.communication_campaigns for select to authenticated using(user_id=(select auth.uid()));
create policy communication_recipients_read_own on public.communication_recipients for select to authenticated using(user_id=(select auth.uid()));
create policy communication_automation_rules_read_own on public.communication_automation_rules for select to authenticated using(user_id=(select auth.uid()));

grant select on public.communication_channels,public.crm_customer_dates,public.customer_groups,public.customer_group_members,
public.communication_templates,public.communication_policies,public.communication_campaigns,
public.communication_recipients,public.communication_automation_rules to authenticated;

create function public.create_customer_group(name_value text,description_value text default null,customer_ids_value uuid[] default '{}')
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); group_id_value uuid; requested_count integer; owned_count integer;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select count(distinct value) into requested_count from unnest(customer_ids_value) value;
  select count(*) into owned_count from public.crm_customers where user_id=uid and id=any(customer_ids_value);
  if requested_count <> owned_count then raise exception 'CUSTOMER_OWNERSHIP_REQUIRED'; end if;
  insert into public.customer_groups(user_id,name,description) values(uid,btrim(name_value),nullif(btrim(description_value),'')) returning id into group_id_value;
  insert into public.customer_group_members(group_id,customer_id,user_id) select group_id_value,id,uid from public.crm_customers where user_id=uid and id=any(customer_ids_value);
  return group_id_value;
end $$;

create function public.create_communication_template(name_value text,category_value text,channel_value text,subject_value text,body_value text)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); result_id uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists(select 1 from public.communication_channels where code=upper(channel_value) and status='active') then raise exception 'CHANNEL_NOT_FOUND'; end if;
  insert into public.communication_templates(user_id,name,category,channel,subject,body,allowed_variables)
  values(uid,btrim(name_value),btrim(category_value),upper(channel_value),nullif(btrim(subject_value),''),btrim(body_value),array['customer_name','salesperson_name','company_name','appointment_date']) returning id into result_id;
  return result_id;
end $$;

create function public.create_communication_campaign(name_value text,channel_value text,audience_type_value text,customer_ids_value uuid[] default '{}',group_id_value uuid default null,template_id_value uuid default null,subject_value text default null,body_value text default '',scheduled_at_value timestamptz default null,save_as_draft_value boolean default true,idempotency_key_value text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); result_id uuid; calendar_id uuid; event_type_id_value uuid; customer_id_value uuid; permission_record record; policy_record record; recipient_status text; campaign_status text; permission_channel text := lower(channel_value); candidate_ids uuid[] := array[]::uuid[]; effective_send_at timestamptz := coalesce(scheduled_at_value,now()); local_send_time time; sent_count integer;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if upper(channel_value) not in ('IN_APP','WEB_PUSH','PWA_PUSH','EMAIL','SMS') then raise exception 'CHANNEL_NOT_FOUND'; end if;
  if group_id_value is not null and not exists(select 1 from public.customer_groups where id=group_id_value and user_id=uid) then raise exception 'GROUP_NOT_FOUND'; end if;
  if template_id_value is not null and not exists(select 1 from public.communication_templates where id=template_id_value and user_id=uid) then raise exception 'TEMPLATE_NOT_FOUND'; end if;
  if audience_type_value in ('individual','selected') then
    candidate_ids := customer_ids_value;
  elsif audience_type_value='group' then
    select coalesce(array_agg(customer_id),'{}') into candidate_ids from public.customer_group_members where group_id=group_id_value and user_id=uid;
  elsif audience_type_value='all_allowed' then
    select coalesce(array_agg(c.id),'{}') into candidate_ids from public.crm_customers c join public.crm_contact_permissions p on p.customer_id=c.id and p.user_id=uid where c.user_id=uid and c.status='active' and p.channel=permission_channel and p.permission_status='allowed';
  elsif audience_type_value='segment' then
    raise exception 'DYNAMIC_SEGMENT_EVALUATOR_NOT_IMPLEMENTED';
  else raise exception 'INVALID_AUDIENCE'; end if;
  if exists(select 1 from unnest(candidate_ids) requested left join public.crm_customers c on c.id=requested and c.user_id=uid where c.id is null) then raise exception 'CUSTOMER_OWNERSHIP_REQUIRED'; end if;
  campaign_status := case when save_as_draft_value then 'draft' else 'scheduled' end;
  insert into public.communication_campaigns(user_id,name,channel,template_id,audience_type,group_id,subject,body,scheduled_at,status,idempotency_key)
  values(uid,btrim(name_value),upper(channel_value),template_id_value,audience_type_value,group_id_value,nullif(btrim(subject_value),''),btrim(body_value),scheduled_at_value,campaign_status,coalesce(nullif(btrim(idempotency_key_value),''),gen_random_uuid()::text)) returning id into result_id;
  foreach customer_id_value in array candidate_ids loop
    select p.* into permission_record from public.crm_contact_permissions p where p.user_id=uid and p.customer_id=customer_id_value and p.channel=permission_channel;
    recipient_status := case when permission_record.permission_status='allowed' then campaign_status else 'skipped_permission' end;
    select * into policy_record from public.communication_policies where user_id=uid;
    if recipient_status <> 'skipped_permission' and policy_record.user_id is not null then
      local_send_time := effective_send_at at time zone policy_record.timezone;
      if policy_record.quiet_hours_start is not null and policy_record.quiet_hours_end is not null and
        ((policy_record.quiet_hours_start < policy_record.quiet_hours_end and local_send_time >= policy_record.quiet_hours_start and local_send_time < policy_record.quiet_hours_end) or
         (policy_record.quiet_hours_start > policy_record.quiet_hours_end and (local_send_time >= policy_record.quiet_hours_start or local_send_time < policy_record.quiet_hours_end))) then
        recipient_status := 'skipped_quiet_hours';
      end if;
      if recipient_status not like 'skipped_%' and policy_record.daily_cap is not null then
        select count(*) into sent_count from public.communication_recipients where user_id=uid and customer_id=customer_id_value and channel=upper(channel_value) and status in ('sent','delivered') and created_at >= date_trunc('day',effective_send_at);
        if sent_count >= policy_record.daily_cap then recipient_status := 'skipped_frequency'; end if;
      end if;
      if recipient_status not like 'skipped_%' and policy_record.weekly_cap is not null then
        select count(*) into sent_count from public.communication_recipients where user_id=uid and customer_id=customer_id_value and channel=upper(channel_value) and status in ('sent','delivered') and created_at >= date_trunc('week',effective_send_at);
        if sent_count >= policy_record.weekly_cap then recipient_status := 'skipped_frequency'; end if;
      end if;
      if recipient_status not like 'skipped_%' and policy_record.monthly_cap is not null then
        select count(*) into sent_count from public.communication_recipients where user_id=uid and customer_id=customer_id_value and channel=upper(channel_value) and status in ('sent','delivered') and created_at >= date_trunc('month',effective_send_at);
        if sent_count >= policy_record.monthly_cap then recipient_status := 'skipped_frequency'; end if;
      end if;
    end if;
    insert into public.communication_recipients(campaign_id,user_id,customer_id,channel,permission_snapshot,status,idempotency_key,scheduled_at)
    values(result_id,uid,customer_id_value,upper(channel_value),jsonb_build_object('status',coalesce(permission_record.permission_status,'unknown'),'evidence_source',permission_record.evidence_source,'granted_at',permission_record.granted_at,'withdrawn_at',permission_record.withdrawn_at,'captured_at',now()),recipient_status,result_id::text||':'||customer_id_value::text||':'||upper(channel_value),scheduled_at_value);
  end loop;
  if not save_as_draft_value and scheduled_at_value is not null then
    select id into event_type_id_value from public.sales_event_types where code='REMINDER';
    insert into public.sales_activities(user_id,event_type_id,title,description,start_at,status,source)
    values(uid,event_type_id_value,btrim(name_value),'Communication campaign schedule',scheduled_at_value,'scheduled','system') returning id into calendar_id;
    update public.communication_campaigns set calendar_activity_id=calendar_id where id=result_id;
  end if;
  return result_id;
end $$;

create function public.record_communication_delivery(recipient_id_value uuid,status_value text,failure_code_value text default null)
returns void language plpgsql security definer set search_path='' as $$
declare recipient_record record; event_type_id_value uuid; activity_id_value uuid;
begin
  if status_value not in ('sent','delivered','failed') then raise exception 'INVALID_DELIVERY_STATUS'; end if;
  select r.*,c.name as campaign_name,c.body from public.communication_recipients r join public.communication_campaigns c on c.id=r.campaign_id where r.id=recipient_id_value for update into recipient_record;
  if recipient_record.id is null then raise exception 'RECIPIENT_NOT_FOUND'; end if;
  if recipient_record.status in ('sent','delivered') and status_value in ('sent','delivered') then return; end if;
  update public.communication_recipients set status=status_value,attempted_at=now(),delivered_at=case when status_value='delivered' then now() else delivered_at end,failure_code=nullif(btrim(failure_code_value),'') where id=recipient_id_value;
  if status_value in ('sent','delivered') and recipient_record.activity_id is null then
    select id into event_type_id_value from public.sales_event_types where code=case when recipient_record.channel='SMS' then 'SMS' else 'EMAIL' end;
    insert into public.sales_activities(user_id,customer_id,event_type_id,title,description,start_at,status,source,result)
    values(recipient_record.user_id,recipient_record.customer_id,event_type_id_value,recipient_record.campaign_name,'Communication delivery record',now(),'completed','system',status_value)
    returning id into activity_id_value;
    update public.communication_recipients set activity_id=activity_id_value where id=recipient_id_value;
  end if;
end $$;

create function public.create_communication_automation(name_value text,trigger_type_value text,trigger_config_value jsonb,audience_type_value text,group_id_value uuid,channel_value text,template_id_value uuid,next_run_at_value timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); result_id uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if not exists(select 1 from public.communication_templates where id=template_id_value and user_id=uid and channel=upper(channel_value)) then raise exception 'TEMPLATE_NOT_FOUND'; end if;
  if group_id_value is not null and not exists(select 1 from public.customer_groups where id=group_id_value and user_id=uid) then raise exception 'GROUP_NOT_FOUND'; end if;
  insert into public.communication_automation_rules(user_id,name,trigger_type,trigger_config,audience_type,group_id,channel,template_id,next_run_at)
  values(uid,btrim(name_value),trigger_type_value,coalesce(trigger_config_value,'{}'),audience_type_value,group_id_value,upper(channel_value),template_id_value,next_run_at_value) returning id into result_id;
  return result_id;
end $$;

revoke all on function public.create_customer_group(text,text,uuid[]) from public;
revoke all on function public.create_communication_template(text,text,text,text,text) from public;
revoke all on function public.create_communication_campaign(text,text,text,uuid[],uuid,uuid,text,text,timestamptz,boolean,text) from public;
revoke all on function public.create_communication_automation(text,text,jsonb,text,uuid,text,uuid,timestamptz) from public;
revoke all on function public.record_communication_delivery(uuid,text,text) from public;
grant execute on function public.create_customer_group(text,text,uuid[]) to authenticated;
grant execute on function public.create_communication_template(text,text,text,text,text) to authenticated;
grant execute on function public.create_communication_campaign(text,text,text,uuid[],uuid,uuid,text,text,timestamptz,boolean,text) to authenticated;
grant execute on function public.create_communication_automation(text,text,jsonb,text,uuid,text,uuid,timestamptz) to authenticated;
grant execute on function public.record_communication_delivery(uuid,text,text) to service_role;

comment on table public.communication_recipients is 'Per-customer delivery plan with immutable permission evidence captured at campaign creation; never implies provider delivery.';
comment on table public.communication_automation_rules is 'Rule definitions only. A compliant scheduler/provider worker is intentionally not included.';
