-- BIZAITO Sales Calendar / CRM / Unified Activity foundation.
-- Local validation only. No Production rollout is authorized.

create table public.sales_event_types (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  category text not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  constraint sales_event_types_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,79}$'),
  constraint sales_event_types_category_check check (category in ('crm','communication','sales','commerce','referral','credit','project','academy','task','system')),
  constraint sales_event_types_status_check check (status in ('active','inactive'))
);

insert into public.sales_event_types(code,name,category) values
('CUSTOMER_CREATED','Customer created','crm'),('LEAD_CREATED','Lead created','crm'),
('CALL','Call','communication'),('SMS','SMS','communication'),('EMAIL','Email','communication'),
('MEETING','Meeting','sales'),('CONSULTATION','Consultation','sales'),('FOLLOW_UP','Follow up','sales'),
('QUOTE','Quote','sales'),('PROPOSAL','Proposal','sales'),('CONTRACT','Contract','sales'),
('PAYMENT','Payment','commerce'),('PURCHASE','Purchase','commerce'),('REFERRAL','Referral','referral'),
('CREDIT','Credit','credit'),('PROJECT','Project','project'),('ACADEMY','Academy','academy'),
('TASK','Task','task'),('REMINDER','Reminder','task'),('NOTE','Note','crm'),('SYSTEM_EVENT','System event','system')
on conflict(code) do nothing;

create table public.sales_pipeline_stages (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete cascade,
  code text not null,
  name text not null,
  position integer not null,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  constraint sales_pipeline_stage_owner_code_key unique nulls not distinct(owner_user_id,code),
  constraint sales_pipeline_stage_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,49}$'),
  constraint sales_pipeline_stage_position_check check (position >= 0),
  constraint sales_pipeline_stage_status_check check (status in ('active','inactive'))
);

insert into public.sales_pipeline_stages(owner_user_id,code,name,position) values
(null,'NEW','New',10),(null,'CONTACTED','Contacted',20),(null,'QUALIFIED','Qualified',30),
(null,'CONSULTING','Consulting',40),(null,'PROPOSAL','Proposal',50),(null,'NEGOTIATION','Negotiation',60),
(null,'WON','Won',70),(null,'LOST','Lost',80),(null,'RETENTION','Retention',90)
on conflict(owner_user_id,code) do nothing;

create table public.crm_customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  email text,
  phone text,
  company text,
  source text,
  interested_product text,
  pipeline_stage_id uuid references public.sales_pipeline_stages(id) on delete set null,
  lead_score numeric(7,3),
  intent_score numeric(7,3),
  assigned_to uuid references auth.users(id) on delete set null,
  status text not null default 'active',
  last_contact_at timestamptz,
  next_action text,
  next_action_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint crm_customers_name_check check (char_length(btrim(display_name)) between 1 and 120),
  constraint crm_customers_email_check check (email is null or char_length(email) between 3 and 320),
  constraint crm_customers_phone_check check (phone is null or char_length(phone) between 3 and 40),
  constraint crm_customers_status_check check (status in ('active','inactive','blocked')),
  constraint crm_customers_lead_score_check check (lead_score is null or lead_score between 0 and 100),
  constraint crm_customers_intent_score_check check (intent_score is null or intent_score between 0 and 100)
);

create index crm_customers_user_updated_idx on public.crm_customers(user_id,updated_at desc);
create trigger crm_customers_set_updated_at before update on public.crm_customers for each row execute function public.set_current_timestamp_updated_at();

create table public.crm_leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null unique references public.crm_customers(id) on delete cascade,
  pipeline_stage_id uuid references public.sales_pipeline_stages(id) on delete set null,
  qualification_status text not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint crm_leads_status_check check (qualification_status in ('new','contacted','qualified','unqualified','won','lost')),
  constraint crm_leads_id_owner_key unique(id,user_id)
);
create trigger crm_leads_set_updated_at before update on public.crm_leads for each row execute function public.set_current_timestamp_updated_at();

create table public.crm_contact_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.crm_customers(id) on delete cascade,
  channel text not null,
  permission_status text not null default 'unknown',
  evidence_source text,
  granted_at timestamptz,
  withdrawn_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint crm_contact_permissions_customer_channel_key unique(customer_id,channel),
  constraint crm_contact_permissions_channel_check check (channel in ('call','email','sms','other')),
  constraint crm_contact_permissions_status_check check (permission_status in ('unknown','allowed','denied','withdrawn'))
);
create trigger crm_contact_permissions_set_updated_at before update on public.crm_contact_permissions for each row execute function public.set_current_timestamp_updated_at();

create table public.sales_activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references public.crm_customers(id) on delete cascade,
  lead_id uuid references public.crm_leads(id) on delete set null,
  project_id uuid,
  event_type_id uuid not null references public.sales_event_types(id) on delete restrict,
  title text not null,
  description text,
  start_at timestamptz not null,
  end_at timestamptz,
  status text not null default 'scheduled',
  priority text not null default 'normal',
  source text not null default 'manual',
  result text,
  next_action text,
  next_action_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint sales_activities_title_check check (char_length(btrim(title)) between 1 and 200),
  constraint sales_activities_time_check check (end_at is null or end_at >= start_at),
  constraint sales_activities_status_check check (status in ('scheduled','in_progress','completed','cancelled','missed')),
  constraint sales_activities_priority_check check (priority in ('low','normal','high','hot')),
  constraint sales_activities_source_check check (source in ('manual','crm','calendar','system','ai_suggestion','referral','credit','project','academy'))
);
create index sales_activities_user_start_idx on public.sales_activities(user_id,start_at);
create index sales_activities_customer_start_idx on public.sales_activities(customer_id,start_at desc);
create trigger sales_activities_set_updated_at before update on public.sales_activities for each row execute function public.set_current_timestamp_updated_at();

create table public.activity_reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid not null references public.sales_activities(id) on delete cascade,
  channel text not null default 'in_app',
  offset_minutes integer not null default 0,
  remind_at timestamptz not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  constraint activity_reminders_channel_check check (channel in ('in_app','web_push','pwa_push','email','sms')),
  constraint activity_reminders_status_check check (status in ('pending','sent','cancelled','failed')),
  constraint activity_reminders_offset_check check (offset_minutes in (0,10,30,60,1440)),
  constraint activity_reminders_activity_channel_time_key unique(activity_id,channel,remind_at)
);

create table public.member_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  activity_id uuid references public.sales_activities(id) on delete cascade,
  customer_id uuid references public.crm_customers(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text,
  deep_link text,
  status text not null default 'unread',
  occurred_at timestamptz not null default now(),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint member_notifications_status_check check (status in ('unread','read','archived')),
  constraint member_notifications_deep_link_check check (deep_link is null or (deep_link like '/%' and deep_link not like '//%'))
);
create index member_notifications_user_status_idx on public.member_notifications(user_id,status,occurred_at desc);

create table public.activity_schedule_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references public.crm_customers(id) on delete cascade,
  rule_type text not null,
  rule_config jsonb not null default '{}'::jsonb,
  next_run_at timestamptz,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint activity_schedule_rules_type_check check (rule_type in ('relative_days','monthly_day','before_date','custom')),
  constraint activity_schedule_rules_status_check check (status in ('draft','active','paused','archived'))
);
create trigger activity_schedule_rules_set_updated_at before update on public.activity_schedule_rules for each row execute function public.set_current_timestamp_updated_at();

create table public.ai_sales_recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references public.crm_customers(id) on delete cascade,
  recommendation_type text not null,
  suggested_action text not null,
  suggested_at timestamptz not null default now(),
  evidence_activity_ids uuid[] not null default '{}',
  status text not null default 'suggested',
  accepted_activity_id uuid references public.sales_activities(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint ai_sales_recommendations_status_check check (status in ('suggested','accepted','dismissed','expired'))
);

alter table public.sales_event_types enable row level security;
alter table public.sales_pipeline_stages enable row level security;
alter table public.crm_customers enable row level security;
alter table public.crm_leads enable row level security;
alter table public.crm_contact_permissions enable row level security;
alter table public.sales_activities enable row level security;
alter table public.activity_reminders enable row level security;
alter table public.member_notifications enable row level security;
alter table public.activity_schedule_rules enable row level security;
alter table public.ai_sales_recommendations enable row level security;

create policy sales_event_types_read_active on public.sales_event_types for select to authenticated using(status='active');
create policy sales_pipeline_stages_read_available on public.sales_pipeline_stages for select to authenticated using(status='active' and (owner_user_id is null or owner_user_id=(select auth.uid())));
create policy crm_customers_read_own on public.crm_customers for select to authenticated using(user_id=(select auth.uid()));
create policy crm_leads_read_own on public.crm_leads for select to authenticated using(user_id=(select auth.uid()));
create policy crm_contact_permissions_read_own on public.crm_contact_permissions for select to authenticated using(user_id=(select auth.uid()));
create policy sales_activities_read_own on public.sales_activities for select to authenticated using(user_id=(select auth.uid()));
create policy activity_reminders_read_own on public.activity_reminders for select to authenticated using(user_id=(select auth.uid()));
create policy member_notifications_read_own on public.member_notifications for select to authenticated using(user_id=(select auth.uid()));
create policy activity_schedule_rules_read_own on public.activity_schedule_rules for select to authenticated using(user_id=(select auth.uid()));
create policy ai_sales_recommendations_read_own on public.ai_sales_recommendations for select to authenticated using(user_id=(select auth.uid()));

grant select on public.sales_event_types,public.sales_pipeline_stages,public.crm_customers,public.crm_leads,
public.crm_contact_permissions,public.sales_activities,public.activity_reminders,public.member_notifications,
public.activity_schedule_rules,public.ai_sales_recommendations to authenticated;

create function public.create_crm_customer(display_name_value text, email_value text default null, phone_value text default null, company_value text default null, source_value text default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); customer_id_value uuid; default_stage uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if char_length(btrim(display_name_value)) not between 1 and 120 then raise exception 'INVALID_CUSTOMER_NAME'; end if;
  select id into default_stage from public.sales_pipeline_stages where owner_user_id is null and code='NEW' and status='active';
  insert into public.crm_customers(user_id,display_name,email,phone,company,source,pipeline_stage_id,assigned_to)
  values(uid,btrim(display_name_value),nullif(btrim(email_value),''),nullif(btrim(phone_value),''),nullif(btrim(company_value),''),nullif(btrim(source_value),''),default_stage,uid)
  returning id into customer_id_value;
  insert into public.crm_leads(user_id,customer_id,pipeline_stage_id) values(uid,customer_id_value,default_stage);
  insert into public.crm_contact_permissions(user_id,customer_id,channel) values(uid,customer_id_value,'call'),(uid,customer_id_value,'email'),(uid,customer_id_value,'sms');
  return customer_id_value;
end $$;

create function public.create_sales_activity(customer_id_value uuid,event_type_code_value text,title_value text,description_value text,start_at_value timestamptz,end_at_value timestamptz default null,priority_value text default 'normal',source_value text default 'manual',next_action_value text default null,next_action_at_value timestamptz default null)
returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); type_id uuid; activity_id_value uuid; lead_id_value uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if customer_id_value is not null and not exists(select 1 from public.crm_customers where id=customer_id_value and user_id=uid) then raise exception 'CUSTOMER_NOT_FOUND'; end if;
  select id into type_id from public.sales_event_types where code=upper(event_type_code_value) and status='active';
  if type_id is null then raise exception 'EVENT_TYPE_NOT_FOUND'; end if;
  select id into lead_id_value from public.crm_leads where customer_id=customer_id_value and user_id=uid;
  insert into public.sales_activities(user_id,customer_id,lead_id,event_type_id,title,description,start_at,end_at,priority,source,next_action,next_action_at)
  values(uid,customer_id_value,lead_id_value,type_id,btrim(title_value),nullif(btrim(description_value),''),start_at_value,end_at_value,priority_value,source_value,nullif(btrim(next_action_value),''),next_action_at_value)
  returning id into activity_id_value;
  if customer_id_value is not null and next_action_value is not null then update public.crm_customers set next_action=next_action_value,next_action_at=next_action_at_value where id=customer_id_value and user_id=uid; end if;
  return activity_id_value;
end $$;

create function public.update_sales_activity(activity_id_value uuid,title_value text,start_at_value timestamptz,end_at_value timestamptz,status_value text,priority_value text,result_value text default null,next_action_value text default null,next_action_at_value timestamptz default null)
returns void language plpgsql security definer set search_path='' as $$
declare uid uuid := (select auth.uid()); customer_id_value uuid;
begin
  if uid is null then raise exception 'AUTH_REQUIRED'; end if;
  update public.sales_activities set title=btrim(title_value),start_at=start_at_value,end_at=end_at_value,status=status_value,priority=priority_value,result=nullif(btrim(result_value),''),next_action=nullif(btrim(next_action_value),''),next_action_at=next_action_at_value,completed_at=case when status_value='completed' then coalesce(completed_at,now()) else null end
  where id=activity_id_value and user_id=uid returning customer_id into customer_id_value;
  if not found then raise exception 'ACTIVITY_NOT_FOUND'; end if;
  if customer_id_value is not null then update public.crm_customers set last_contact_at=case when status_value='completed' then now() else last_contact_at end,next_action=nullif(btrim(next_action_value),''),next_action_at=next_action_at_value where id=customer_id_value and user_id=uid; end if;
end $$;

revoke all on function public.create_crm_customer(text,text,text,text,text) from public;
revoke all on function public.create_sales_activity(uuid,text,text,text,timestamptz,timestamptz,text,text,text,timestamptz) from public;
revoke all on function public.update_sales_activity(uuid,text,timestamptz,timestamptz,text,text,text,text,timestamptz) from public;
grant execute on function public.create_crm_customer(text,text,text,text,text) to authenticated;
grant execute on function public.create_sales_activity(uuid,text,text,text,timestamptz,timestamptz,text,text,text,timestamptz) to authenticated;
grant execute on function public.update_sales_activity(uuid,text,timestamptz,timestamptz,text,text,text,text,timestamptz) to authenticated;

comment on table public.sales_activities is 'Single activity source for calendar, CRM timeline, MY activity, notifications, AI evidence and analytics.';
comment on table public.ai_sales_recommendations is 'AI suggestions remain distinct from observed activity facts until explicitly accepted.';
