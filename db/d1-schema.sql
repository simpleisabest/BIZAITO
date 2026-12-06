-- BIZAITO — Cloudflare D1 스키마
--
-- Supabase(PostgreSQL) → Cloudflare D1(SQLite) 변환본.
-- 생성: d1-migration/tools/pg2sqlite.mjs (원본: supabase/migrations/*.sql)
-- 적용: wrangler d1 execute <DB> --file db/d1-schema.sql --remote
-- 주의: RLS 정책·GRANT·PL/pgSQL 함수·트리거·뷰는 SQLite에 없다.
--      옮기지 못한 목록과 대체 구현 위치는 같은 폴더의 d1-schema-notes.md 참고.

-- SQLite/D1은 foreign_keys PRAGMA를 켜지 않는 한 FK를 강제하지 않는다.
-- 시드 순서·운영 이관 편의를 위해 기본값(OFF)을 그대로 둔다. 앱에서 무결성을 지킨다.

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  display_name TEXT,
  username TEXT,
  avatar_path TEXT,
  bio TEXT,
  account_status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT profiles_account_status_check check (account_status in ('active', 'suspended', 'withdrawal_pending', 'withdrawn'))
);

CREATE UNIQUE INDEX IF NOT EXISTS profiles_username_key ON profiles (username) WHERE username is not null;;

CREATE INDEX IF NOT EXISTS profiles_account_status_idx ON profiles (account_status);

CREATE TABLE IF NOT EXISTS roles (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  system_role INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id TEXT NOT NULL REFERENCES profiles (id) on delete cascade,
  role_id TEXT NOT NULL REFERENCES roles (id) on delete restrict,
  assigned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  assigned_by TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  primary key (user_id, role_id),
  CONSTRAINT user_roles_status_check check (status in ('active', 'revoked'))
);

CREATE INDEX IF NOT EXISTS user_roles_active_role_idx ON user_roles (role_id, user_id) WHERE status = 'active';;

insert into roles (id, code, name, description, system_role) values ('00000000-0000-4000-8000-000000000001', 'user', 'User', '일반 회원', 1), ('00000000-0000-4000-8000-000000000002', 'pro', 'PRO', '승인된 전문가 역할', 1), ('00000000-0000-4000-8000-000000000003', 'instructor', 'Instructor', '교육 과정 강사 역할', 1), ('00000000-0000-4000-8000-000000000004', 'contributor', 'Contributor', 'NEWS 기고자 역할', 1), ('00000000-0000-4000-8000-000000000005', 'journalist', 'Journalist', 'NEWS 기자단 역할', 1), ('00000000-0000-4000-8000-000000000006', 'editor', 'Editor', '콘텐츠 편집자 역할', 1), ('00000000-0000-4000-8000-000000000007', 'admin', 'Admin', '플랫폼 관리자 역할', 1) on conflict (code) do nothing;

CREATE TABLE IF NOT EXISTS legal_documents (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  document_type TEXT NOT NULL,
  version TEXT NOT NULL,
  effective_date TEXT NOT NULL,
  reconsent_required INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'draft',
  public_path TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT legal_documents_type_check check (document_type in ( 'terms', 'privacy_required', 'email_advertising', 'sms_advertising' )),
  CONSTRAINT legal_documents_status_check check (status in ('draft', 'legal_review', 'published', 'superseded', 'archived')),
  CONSTRAINT legal_documents_public_path_check check (public_path like '/%'),
  CONSTRAINT legal_documents_type_version_key unique (document_type, version)
);

CREATE UNIQUE INDEX IF NOT EXISTS legal_documents_one_published_type_idx ON legal_documents (document_type) WHERE status = 'published';;

CREATE TABLE IF NOT EXISTS consent_records (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  consent_type TEXT NOT NULL,
  document_id TEXT NOT NULL REFERENCES legal_documents (id) on delete restrict,
  document_version TEXT NOT NULL,
  required_or_optional TEXT NOT NULL,
  agreed INTEGER NOT NULL,
  agreed_at TEXT,
  withdrawn_at TEXT,
  signup_provider TEXT NOT NULL,
  context TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT consent_records_type_check check (consent_type in ('terms', 'privacy_required', 'email_advertising', 'sms_advertising')),
  CONSTRAINT consent_records_requirement_check check (required_or_optional in ('required', 'optional')),
  CONSTRAINT consent_records_provider_check check (signup_provider in ('email', 'google', 'kakao', 'naver', 'apple')),
  CONSTRAINT consent_records_context_check check (context in ('signup', 'reconsent', 'settings', 'withdrawal')),
  CONSTRAINT consent_records_agreement_time_check check ((agreed and agreed_at is not null) or (not agreed and withdrawn_at is not null))
);

CREATE INDEX IF NOT EXISTS consent_records_user_type_idx ON consent_records (user_id, consent_type, agreed_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS consent_records_active_agreement_idx ON consent_records (user_id, document_id, context) WHERE agreed and withdrawn_at is null;;

CREATE TABLE IF NOT EXISTS referral_levels (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  qualification_rule TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT referral_levels_status_check check (status in ('draft', 'active', 'inactive'))
);

CREATE TABLE IF NOT EXISTS referral_profiles (
  user_id TEXT PRIMARY KEY,
  referral_code TEXT NOT NULL UNIQUE,
  level_id TEXT REFERENCES referral_levels (id) on delete set null,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT referral_profiles_status_check check (status in ('active', 'suspended', 'closed'))
);

CREATE TABLE IF NOT EXISTS referrals (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  referrer_user_id TEXT NOT NULL,
  referred_user_id TEXT NOT NULL,
  referral_code TEXT NOT NULL,
  referred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  qualified_at TEXT,
  status TEXT NOT NULL DEFAULT 'signed_up',
  source TEXT,
  campaign TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT referrals_one_referrer_per_member unique (referred_user_id),
  CONSTRAINT referrals_not_self_check check (referrer_user_id <> referred_user_id),
  CONSTRAINT referrals_status_check check (status in ('invited', 'signed_up', 'verified', 'qualified', 'active', 'inactive', 'blocked'))
);

CREATE INDEX IF NOT EXISTS referrals_referrer_status_idx ON referrals (referrer_user_id, status);

CREATE TABLE IF NOT EXISTS referral_event_types (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT referral_event_types_status_check check (status in ('active', 'inactive'))
);

insert into referral_event_types(code, name, description) values ('SIGNUP_COMPLETED', 'Signup completed', 'Required signup consent completed'), ('PROFILE_COMPLETED', 'Profile completed', 'Approved profile completion threshold met'), ('FIRST_PURCHASE', 'First purchase', 'First eligible paid activity'), ('SUBSCRIPTION_STARTED', 'Subscription started', 'Eligible subscription started'), ('SUBSCRIPTION_RENEWED', 'Subscription renewed', 'Eligible subscription renewed'), ('ACADEMY_PURCHASED', 'Academy purchased', 'Eligible academy purchase'), ('MARKET_PURCHASED', 'Market purchased', 'Eligible market purchase'), ('PROJECT_COMPLETED', 'Project completed', 'Eligible project completed'), ('AD_PURCHASED', 'Ad purchased', 'Eligible advertising purchase') on conflict(code) do nothing;

CREATE TABLE IF NOT EXISTS referral_events (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  event_type_id TEXT NOT NULL REFERENCES referral_event_types (id) on delete restrict,
  actor_user_id TEXT NOT NULL,
  referral_id TEXT REFERENCES referrals (id) on delete set null,
  idempotency_key TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL,
  source_id TEXT,
  platform_revenue NUMERIC,
  status TEXT NOT NULL DEFAULT 'pending',
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  confirmed_at TEXT,
  reversed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT referral_events_status_check check (status in ('pending', 'confirmed', 'reversed', 'rejected')),
  CONSTRAINT referral_events_revenue_check check (platform_revenue is null or platform_revenue >= 0)
);

CREATE TABLE IF NOT EXISTS credit_rules (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  event_type_id TEXT NOT NULL REFERENCES referral_event_types (id) on delete restrict,
  name TEXT NOT NULL,
  reward_type TEXT NOT NULL,
  fixed_credit NUMERIC,
  platform_revenue_percent NUMERIC,
  per_user_limit INTEGER,
  validity_days INTEGER,
  status TEXT NOT NULL DEFAULT 'draft',
  valid_from TEXT,
  valid_to TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT credit_rules_reward_type_check check (reward_type in ('fixed_credit', 'percent_of_platform_revenue')),
  CONSTRAINT credit_rules_value_check check ((reward_type = 'fixed_credit' and fixed_credit > 0 and platform_revenue_percent is null) or (reward_type = 'percent_of_platform_revenue' and platform_revenue_percent > 0 and platform_revenue_percent <= 1 and fixed_credit is null)),
  CONSTRAINT credit_rules_status_check check (status in ('draft', 'active', 'inactive', 'archived')),
  CONSTRAINT credit_rules_limit_check check (per_user_limit is null or per_user_limit > 0),
  CONSTRAINT credit_rules_validity_check check (validity_days is null or validity_days > 0),
  CONSTRAINT credit_rules_date_check check (valid_to is null or valid_from is null or valid_to > valid_from)
);

CREATE TABLE IF NOT EXISTS credit_accounts (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL UNIQUE,
  credit_unit TEXT NOT NULL DEFAULT 'service_credit',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT credit_accounts_id_user_key unique (id, user_id),
  CONSTRAINT credit_accounts_unit_check check (credit_unit = 'service_credit'),
  CONSTRAINT credit_accounts_status_check check (status in ('active', 'suspended', 'closed'))
);

CREATE TABLE IF NOT EXISTS credit_transactions (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  account_id TEXT NOT NULL REFERENCES credit_accounts (id) on delete cascade,
  user_id TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  transaction_type TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_id TEXT,
  referral_id TEXT REFERENCES referrals (id) on delete set null,
  rule_id TEXT REFERENCES credit_rules (id) on delete set null,
  event_id TEXT REFERENCES referral_events (id) on delete set null,
  reversal_of_id TEXT REFERENCES credit_transactions (id) on delete restrict,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending',
  description TEXT,
  expires_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  confirmed_at TEXT,
  reversed_at TEXT,
  CONSTRAINT credit_transactions_type_check check (transaction_type in ('earn', 'use', 'expire', 'adjust', 'cancel', 'refund')),
  CONSTRAINT credit_transactions_status_check check (status in ('pending', 'confirmed', 'reversed', 'cancelled')),
  CONSTRAINT credit_transactions_amount_check check (amount <> 0),
  CONSTRAINT credit_transactions_account_owner_fk foreign key (account_id, user_id) REFERENCES credit_accounts (id, user_id) on delete cascade
);

CREATE INDEX IF NOT EXISTS credit_transactions_user_created_idx ON credit_transactions (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS credit_transactions_account_status_idx ON credit_transactions (account_id, status, created_at DESC);

CREATE TABLE IF NOT EXISTS sales_event_types (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT sales_event_types_category_check check (category in ('crm','communication','sales','commerce','referral','credit','project','academy','task','system')),
  CONSTRAINT sales_event_types_status_check check (status in ('active','inactive'))
);

insert into sales_event_types(code,name,category) values ('CUSTOMER_CREATED','Customer created','crm'),('LEAD_CREATED','Lead created','crm'), ('CALL','Call','communication'),('SMS','SMS','communication'),('EMAIL','Email','communication'), ('MEETING','Meeting','sales'),('CONSULTATION','Consultation','sales'),('FOLLOW_UP','Follow up','sales'), ('QUOTE','Quote','sales'),('PROPOSAL','Proposal','sales'),('CONTRACT','Contract','sales'), ('PAYMENT','Payment','commerce'),('PURCHASE','Purchase','commerce'),('REFERRAL','Referral','referral'), ('CREDIT','Credit','credit'),('PROJECT','Project','project'),('ACADEMY','Academy','academy'), ('TASK','Task','task'),('REMINDER','Reminder','task'),('NOTE','Note','crm'),('SYSTEM_EVENT','System event','system') on conflict(code) do nothing;

CREATE TABLE IF NOT EXISTS sales_pipeline_stages (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  owner_user_id TEXT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  position INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT sales_pipeline_stage_owner_code_key UNIQUE(owner_user_id,code),
  CONSTRAINT sales_pipeline_stage_position_check check (position >= 0),
  CONSTRAINT sales_pipeline_stage_status_check check (status in ('active','inactive'))
);

insert into sales_pipeline_stages(owner_user_id,code,name,position) values (null,'NEW','New',10),(null,'CONTACTED','Contacted',20),(null,'QUALIFIED','Qualified',30), (null,'CONSULTING','Consulting',40),(null,'PROPOSAL','Proposal',50),(null,'NEGOTIATION','Negotiation',60), (null,'WON','Won',70),(null,'LOST','Lost',80),(null,'RETENTION','Retention',90) on conflict(owner_user_id,code) do nothing;

CREATE TABLE IF NOT EXISTS crm_customers (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  source TEXT,
  interested_product TEXT,
  pipeline_stage_id TEXT REFERENCES sales_pipeline_stages (id) on delete set null,
  lead_score NUMERIC,
  intent_score NUMERIC,
  assigned_to TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  last_contact_at TEXT,
  next_action TEXT,
  next_action_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT crm_customers_status_check check (status in ('active','inactive','blocked')),
  CONSTRAINT crm_customers_lead_score_check check (lead_score is null or lead_score between 0 and 100),
  CONSTRAINT crm_customers_intent_score_check check (intent_score is null or intent_score between 0 and 100)
);

CREATE INDEX IF NOT EXISTS crm_customers_user_updated_idx ON crm_customers (user_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS crm_leads (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT NOT NULL UNIQUE REFERENCES crm_customers (id) on delete cascade,
  pipeline_stage_id TEXT REFERENCES sales_pipeline_stages (id) on delete set null,
  qualification_status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT crm_leads_status_check check (qualification_status in ('new','contacted','qualified','unqualified','won','lost')),
  CONSTRAINT crm_leads_id_owner_key unique(id,user_id)
);

CREATE TABLE IF NOT EXISTS crm_contact_permissions (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT NOT NULL REFERENCES crm_customers (id) on delete cascade,
  channel TEXT NOT NULL,
  permission_status TEXT NOT NULL DEFAULT 'unknown',
  evidence_source TEXT,
  granted_at TEXT,
  withdrawn_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT crm_contact_permissions_customer_channel_key unique(customer_id,channel),
  CONSTRAINT crm_contact_permissions_channel_check check (channel in ('call','email','sms','other')),
  CONSTRAINT crm_contact_permissions_status_check check (permission_status in ('unknown','allowed','denied','withdrawn'))
);

CREATE TABLE IF NOT EXISTS sales_activities (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT REFERENCES crm_customers (id) on delete cascade,
  lead_id TEXT REFERENCES crm_leads (id) on delete set null,
  project_id TEXT,
  event_type_id TEXT NOT NULL REFERENCES sales_event_types (id) on delete restrict,
  title TEXT NOT NULL,
  description TEXT,
  start_at TEXT NOT NULL,
  end_at TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled',
  priority TEXT NOT NULL DEFAULT 'normal',
  source TEXT NOT NULL DEFAULT 'manual',
  result TEXT,
  next_action TEXT,
  next_action_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  completed_at TEXT,
  CONSTRAINT sales_activities_time_check check (end_at is null or end_at >= start_at),
  CONSTRAINT sales_activities_status_check check (status in ('scheduled','in_progress','completed','cancelled','missed')),
  CONSTRAINT sales_activities_priority_check check (priority in ('low','normal','high','hot')),
  CONSTRAINT sales_activities_source_check check (source in ('manual','crm','calendar','system','ai_suggestion','referral','credit','project','academy'))
);

CREATE INDEX IF NOT EXISTS sales_activities_user_start_idx ON sales_activities (user_id, start_at);

CREATE INDEX IF NOT EXISTS sales_activities_customer_start_idx ON sales_activities (customer_id, start_at DESC);

CREATE TABLE IF NOT EXISTS activity_reminders (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  activity_id TEXT NOT NULL REFERENCES sales_activities (id) on delete cascade,
  channel TEXT NOT NULL DEFAULT 'in_app',
  offset_minutes INTEGER NOT NULL DEFAULT 0,
  remind_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT activity_reminders_channel_check check (channel in ('in_app','web_push','pwa_push','email','sms')),
  CONSTRAINT activity_reminders_status_check check (status in ('pending','sent','cancelled','failed')),
  CONSTRAINT activity_reminders_offset_check check (offset_minutes in (0,10,30,60,1440)),
  CONSTRAINT activity_reminders_activity_channel_time_key unique(activity_id,channel,remind_at)
);

CREATE TABLE IF NOT EXISTS member_notifications (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  activity_id TEXT REFERENCES sales_activities (id) on delete cascade,
  customer_id TEXT REFERENCES crm_customers (id) on delete cascade,
  notification_type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  deep_link TEXT,
  status TEXT NOT NULL DEFAULT 'unread',
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT member_notifications_status_check check (status in ('unread','read','archived')),
  CONSTRAINT member_notifications_deep_link_check check (deep_link is null or (deep_link like '/%' and deep_link not like '//%'))
);

CREATE INDEX IF NOT EXISTS member_notifications_user_status_idx ON member_notifications (user_id, status, occurred_at DESC);

CREATE TABLE IF NOT EXISTS activity_schedule_rules (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT REFERENCES crm_customers (id) on delete cascade,
  rule_type TEXT NOT NULL,
  rule_config TEXT NOT NULL DEFAULT '{}',
  next_run_at TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT activity_schedule_rules_type_check check (rule_type in ('relative_days','monthly_day','before_date','custom')),
  CONSTRAINT activity_schedule_rules_status_check check (status in ('draft','active','paused','archived'))
);

CREATE TABLE IF NOT EXISTS ai_sales_recommendations (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT REFERENCES crm_customers (id) on delete cascade,
  recommendation_type TEXT NOT NULL,
  suggested_action TEXT NOT NULL,
  suggested_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  evidence_activity_ids TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'suggested',
  accepted_activity_id TEXT REFERENCES sales_activities (id) on delete set null,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT ai_sales_recommendations_status_check check (status in ('suggested','accepted','dismissed','expired'))
);

CREATE TABLE IF NOT EXISTS communication_channels (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  provider_status TEXT NOT NULL DEFAULT 'not_configured',
  status TEXT NOT NULL DEFAULT 'active',
  CONSTRAINT communication_channels_code_check check (code in ('IN_APP','WEB_PUSH','PWA_PUSH','EMAIL','SMS')),
  CONSTRAINT communication_channels_provider_check check (provider_status in ('not_configured','configured','disabled')),
  CONSTRAINT communication_channels_status_check check (status in ('active','inactive'))
);

insert into communication_channels(code,name) values ('IN_APP','In-app'),('WEB_PUSH','Web push'),('PWA_PUSH','PWA push'),('EMAIL','Email'),('SMS','SMS') on conflict(code) do nothing;

CREATE TABLE IF NOT EXISTS crm_customer_dates (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  customer_id TEXT NOT NULL REFERENCES crm_customers (id) on delete cascade,
  date_type TEXT NOT NULL,
  event_date TEXT NOT NULL,
  label TEXT,
  repeats_annually INTEGER NOT NULL DEFAULT 0,
  source_activity_id TEXT REFERENCES sales_activities (id) on delete set null,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT crm_customer_dates_type_check check (date_type in ('birthday','customer_joined','first_consultation','contract','purchase','vehicle_delivery','project_completed','custom')),
  CONSTRAINT crm_customer_dates_customer_type_date_key unique(customer_id,date_type,event_date)
);

CREATE TABLE IF NOT EXISTS customer_groups (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  group_type TEXT NOT NULL DEFAULT 'static',
  filter_definition TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT customer_groups_user_name_key unique(user_id,name),
  CONSTRAINT customer_groups_type_check check (group_type in ('static','dynamic')),
  CONSTRAINT customer_groups_status_check check (status in ('active','archived'))
);

CREATE TABLE IF NOT EXISTS customer_group_members (
  group_id TEXT NOT NULL REFERENCES customer_groups (id) on delete cascade,
  customer_id TEXT NOT NULL REFERENCES crm_customers (id) on delete cascade,
  user_id TEXT NOT NULL,
  added_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  primary key(group_id,customer_id)
);

CREATE TABLE IF NOT EXISTS communication_templates (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  channel TEXT NOT NULL REFERENCES communication_channels (code) on delete restrict,
  subject TEXT,
  body TEXT NOT NULL,
  allowed_variables TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT communication_templates_status_check check (status in ('active','archived'))
);

CREATE TABLE IF NOT EXISTS communication_policies (
  user_id TEXT PRIMARY KEY,
  quiet_hours_start TEXT,
  quiet_hours_end TEXT,
  timezone TEXT NOT NULL DEFAULT 'Asia/Seoul',
  daily_cap INTEGER,
  weekly_cap INTEGER,
  monthly_cap INTEGER,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT communication_policy_daily_cap_check check (daily_cap is null or daily_cap > 0),
  CONSTRAINT communication_policy_weekly_cap_check check (weekly_cap is null or weekly_cap > 0),
  CONSTRAINT communication_policy_monthly_cap_check check (monthly_cap is null or monthly_cap > 0)
);

CREATE TABLE IF NOT EXISTS communication_campaigns (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  channel TEXT NOT NULL REFERENCES communication_channels (code) on delete restrict,
  template_id TEXT REFERENCES communication_templates (id) on delete set null,
  audience_type TEXT NOT NULL,
  group_id TEXT REFERENCES customer_groups (id) on delete set null,
  subject TEXT,
  body TEXT NOT NULL,
  scheduled_at TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  campaign_kind TEXT NOT NULL DEFAULT 'manual',
  idempotency_key TEXT NOT NULL,
  calendar_activity_id TEXT REFERENCES sales_activities (id) on delete set null,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT communication_campaigns_user_idempotency_key unique(user_id,idempotency_key),
  CONSTRAINT communication_campaigns_audience_check check (audience_type in ('individual','selected','group','segment','all_allowed')),
  CONSTRAINT communication_campaigns_status_check check (status in ('draft','scheduled','queued','sent','delivered','failed','cancelled')),
  CONSTRAINT communication_campaigns_kind_check check (campaign_kind in ('manual','birthday','anniversary','seasonal','morning','event'))
);

CREATE INDEX IF NOT EXISTS communication_campaigns_user_schedule_idx ON communication_campaigns (user_id, scheduled_at);

CREATE TABLE IF NOT EXISTS communication_recipients (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  campaign_id TEXT NOT NULL REFERENCES communication_campaigns (id) on delete cascade,
  user_id TEXT NOT NULL,
  customer_id TEXT NOT NULL REFERENCES crm_customers (id) on delete cascade,
  channel TEXT NOT NULL REFERENCES communication_channels (code) on delete restrict,
  permission_snapshot TEXT NOT NULL,
  status TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  scheduled_at TEXT,
  attempted_at TEXT,
  delivered_at TEXT,
  failure_code TEXT,
  activity_id TEXT REFERENCES sales_activities (id) on delete set null,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT communication_recipients_campaign_customer_key unique(campaign_id,customer_id,channel),
  CONSTRAINT communication_recipients_user_idempotency_key unique(user_id,idempotency_key),
  CONSTRAINT communication_recipients_status_check check (status in ('draft','scheduled','queued','sent','delivered','failed','cancelled','skipped_permission','skipped_frequency','skipped_quiet_hours'))
);

CREATE INDEX IF NOT EXISTS communication_recipients_customer_created_idx ON communication_recipients (customer_id, created_at DESC);

CREATE TABLE IF NOT EXISTS communication_automation_rules (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  trigger_type TEXT NOT NULL,
  trigger_config TEXT NOT NULL DEFAULT '{}',
  condition_config TEXT NOT NULL DEFAULT '{}',
  audience_type TEXT NOT NULL,
  group_id TEXT REFERENCES customer_groups (id) on delete set null,
  channel TEXT NOT NULL REFERENCES communication_channels (code) on delete restrict,
  template_id TEXT NOT NULL REFERENCES communication_templates (id) on delete restrict,
  permission_requirement TEXT NOT NULL DEFAULT 'allowed',
  frequency_policy TEXT NOT NULL DEFAULT '{}',
  next_run_at TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT communication_automation_trigger_check check (trigger_type in ('birthday','anniversary','seasonal','weekly','monthly','event_relative','custom_date')),
  CONSTRAINT communication_automation_audience_check check (audience_type in ('individual','selected','group','segment','all_allowed')),
  CONSTRAINT communication_automation_permission_check check (permission_requirement = 'allowed'),
  CONSTRAINT communication_automation_status_check check (status in ('draft','active','paused','archived'))
);

CREATE TABLE IF NOT EXISTS calendar_connector_registry (
  provider TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  availability TEXT NOT NULL,
  supports_read INTEGER NOT NULL DEFAULT 0,
  supports_write INTEGER NOT NULL DEFAULT 0,
  supports_two_way INTEGER NOT NULL DEFAULT 0,
  implementation_note TEXT,
  CONSTRAINT calendar_connector_provider_check check (provider in ('google','microsoft','ics','apple','naver')),
  CONSTRAINT calendar_connector_availability_check check (availability in ('available','foundation','research_required','not_supported'))
);

insert into calendar_connector_registry(provider,name,availability,supports_read,supports_write,supports_two_way,implementation_note) values ('google','Google Calendar','available',1,0,0,'Separate explicit Calendar OAuth; read-only v1'), ('microsoft','Microsoft Outlook Calendar','foundation',0,0,0,'Connector interface only'), ('ics','ICS Calendar','foundation',0,0,0,'URL subscription/import requires SSRF-safe fetcher'), ('apple','Apple / iCloud','research_required',0,0,0,'Do not assume Google-style OAuth'), ('naver','Naver Calendar','research_required',0,0,0,'Official API support must be verified') on conflict(provider) do update set name=excluded.name,availability=excluded.availability,supports_read=excluded.supports_read,supports_write=excluded.supports_write,supports_two_way=excluded.supports_two_way,implementation_note=excluded.implementation_note;

CREATE TABLE IF NOT EXISTS calendar_connections (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  provider TEXT NOT NULL REFERENCES calendar_connector_registry (provider) on delete restrict,
  provider_account_id TEXT,
  provider_account_label TEXT,
  status TEXT NOT NULL DEFAULT 'not_connected',
  sync_mode TEXT NOT NULL DEFAULT 'read_only',
  scopes TEXT NOT NULL DEFAULT '{}',
  encrypted_access_token TEXT,
  encrypted_refresh_token TEXT,
  token_expires_at TEXT,
  refresh_state TEXT NOT NULL DEFAULT 'missing',
  last_synced_at TEXT,
  last_error_code TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT calendar_connections_user_provider_key unique(user_id,provider),
  CONSTRAINT calendar_connections_status_check check (status in ('not_connected','connecting','connected','token_expired','permission_required','error','not_supported')),
  CONSTRAINT calendar_connections_sync_mode_check check (sync_mode in ('read_only','push_only','two_way')),
  CONSTRAINT calendar_connections_refresh_state_check check (refresh_state in ('available','missing','revoked','error'))
);

CREATE TABLE IF NOT EXISTS external_calendars (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  connection_id TEXT NOT NULL REFERENCES calendar_connections (id) on delete cascade,
  external_calendar_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  timezone TEXT,
  access_role TEXT,
  is_primary INTEGER NOT NULL DEFAULT 0,
  selected_for_sync INTEGER NOT NULL DEFAULT 0,
  sync_token TEXT,
  etag TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT external_calendars_connection_external_key unique(connection_id,external_calendar_id)
);

CREATE TABLE IF NOT EXISTS external_event_mappings (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  connection_id TEXT NOT NULL REFERENCES calendar_connections (id) on delete cascade,
  external_calendar_record_id TEXT NOT NULL REFERENCES external_calendars (id) on delete cascade,
  activity_id TEXT NOT NULL UNIQUE REFERENCES sales_activities (id) on delete cascade,
  external_event_id TEXT NOT NULL,
  external_provider TEXT NOT NULL,
  sync_status TEXT NOT NULL DEFAULT 'synced',
  external_updated_at TEXT,
  last_synced_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  etag TEXT,
  location TEXT,
  attendee_summary TEXT NOT NULL DEFAULT '[]',
  provider_reminders TEXT,
  html_link TEXT,
  CONSTRAINT external_event_mapping_unique unique(connection_id,external_calendar_record_id,external_event_id),
  CONSTRAINT external_event_provider_check check (external_provider in ('google','microsoft','ics','apple','naver')),
  CONSTRAINT external_event_sync_status_check check (sync_status in ('pending','synced','conflict','deleted_external','error')),
  CONSTRAINT external_event_link_check check (html_link is null or html_link like 'https://%')
);

CREATE INDEX IF NOT EXISTS external_event_mappings_user_sync_idx ON external_event_mappings (user_id, last_synced_at DESC);

CREATE TABLE IF NOT EXISTS calendar_connector_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  connection_id TEXT REFERENCES calendar_connections (id) on delete set null,
  provider TEXT NOT NULL,
  action TEXT NOT NULL,
  outcome TEXT NOT NULL,
  error_code TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT calendar_connector_audit_outcome_check check (outcome in ('success','failure','cancelled'))
);

CREATE TABLE IF NOT EXISTS member_activity_events (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  source TEXT NOT NULL DEFAULT 'system',
  dedupe_key TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  CONSTRAINT member_activity_event_type_check check (event_type in ('signup_completed','profile_updated','consent_changed','login','logout')),
  CONSTRAINT member_activity_source_check check (source in ('system','auth','profile','consent')),
  unique (user_id, dedupe_key)
);

CREATE INDEX IF NOT EXISTS member_activity_user_occurred_idx ON member_activity_events (user_id, occurred_at DESC);

CREATE TABLE IF NOT EXISTS account_recovery_contacts (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  contact_type TEXT NOT NULL,
  contact_value TEXT NOT NULL,
  contact_value_normalized TEXT NOT NULL,
  is_verified INTEGER NOT NULL DEFAULT 0,
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT account_recovery_contacts_type_check check (contact_type in ('recovery_email')),
  CONSTRAINT account_recovery_contacts_verification_check check ((is_verified and verified_at is not null) or (not is_verified and verified_at is null)),
  unique (user_id, contact_type)
);

CREATE UNIQUE INDEX IF NOT EXISTS account_recovery_contacts_verified_value_key ON account_recovery_contacts (contact_type, contact_value_normalized) WHERE is_verified;;

CREATE INDEX IF NOT EXISTS account_recovery_contacts_user_idx ON account_recovery_contacts (user_id, contact_type);

CREATE TABLE IF NOT EXISTS account_recovery_challenges (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT,
  contact_id TEXT REFERENCES account_recovery_contacts (id) on delete cascade,
  purpose TEXT NOT NULL,
  destination_value TEXT,
  destination_hash TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  consumed_at TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT account_recovery_challenges_purpose_check check (purpose in ('register_recovery_email', 'find_login_email')),
  CONSTRAINT account_recovery_challenges_expiry_check check (expires_at > created_at),
  CONSTRAINT account_recovery_challenges_attempt_check check (attempt_count between 0 and 5),
  CONSTRAINT account_recovery_challenges_destination_check check ((purpose = 'register_recovery_email' and destination_value is not null) or (purpose = 'find_login_email' and destination_value is null))
);

CREATE INDEX IF NOT EXISTS account_recovery_challenges_rate_limit_idx ON account_recovery_challenges (destination_hash, purpose, created_at DESC);

CREATE TABLE IF NOT EXISTS data_sources (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  name TEXT NOT NULL,
  provider TEXT NOT NULL,
  adapter_key TEXT NOT NULL UNIQUE,
  source_type TEXT NOT NULL,
  source_url TEXT NOT NULL,
  api_url TEXT,
  country TEXT NOT NULL,
  language TEXT NOT NULL,
  license_type TEXT NOT NULL,
  license_url TEXT,
  usage_rights TEXT NOT NULL,
  collection_method TEXT NOT NULL,
  collection_status TEXT NOT NULL DEFAULT 'draft',
  last_collected_at TEXT,
  last_verified_at TEXT,
  is_active INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT data_sources_collection_status_check check (collection_status in ('draft','review_required','approved','paused','blocked'))
);

CREATE TABLE IF NOT EXISTS data_raw_records (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  source_id TEXT NOT NULL REFERENCES data_sources (id) on delete restrict,
  external_id TEXT,
  raw_payload TEXT NOT NULL,
  source_updated_at TEXT,
  collected_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  content_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT data_raw_records_id_source_key unique (id, source_id)
);

CREATE INDEX IF NOT EXISTS data_raw_records_source_external_idx ON data_raw_records (source_id, external_id) WHERE external_id is not null;;

CREATE UNIQUE INDEX IF NOT EXISTS data_raw_records_source_hash_key ON data_raw_records (source_id, content_hash);

CREATE INDEX IF NOT EXISTS data_raw_records_collected_idx ON data_raw_records (source_id, collected_at DESC);

CREATE TABLE IF NOT EXISTS data_records (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  source_id TEXT NOT NULL REFERENCES data_sources (id) on delete restrict,
  source_record_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  organization TEXT NOT NULL DEFAULT '',
  website TEXT,
  country TEXT NOT NULL,
  region TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL,
  data_type TEXT NOT NULL,
  metadata TEXT NOT NULL DEFAULT '{}',
  normalized_at TEXT NOT NULL,
  primary_category TEXT NOT NULL,
  secondary_categories TEXT NOT NULL DEFAULT '{}',
  tags TEXT NOT NULL DEFAULT '{}',
  classification_method TEXT NOT NULL,
  classification_confidence NUMERIC NOT NULL,
  classified_at TEXT NOT NULL,
  contains_contact_data INTEGER NOT NULL DEFAULT 0,
  contains_personal_data INTEGER NOT NULL DEFAULT 0,
  compliance_status TEXT NOT NULL DEFAULT 'pending_review',
  marketing_usage_status TEXT NOT NULL DEFAULT 'usage_review_required',
  quality_status TEXT NOT NULL DEFAULT 'unverified',
  quality_score NUMERIC,
  publication_status TEXT NOT NULL DEFAULT 'draft',
  visibility TEXT NOT NULL DEFAULT 'private',
  access_level TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT data_records_primary_category_check check (primary_category in ('company','product','service','professional','public','market','ai_it','marketing')),
  CONSTRAINT data_records_confidence_check check (classification_confidence between 0 and 1),
  CONSTRAINT data_records_compliance_check check (compliance_status in ('pending_review','usage_review_required','cleared','restricted')),
  CONSTRAINT data_records_marketing_usage_check check (marketing_usage_status in ('collected','verified','usage_review_required','marketing_allowed','marketing_restricted')),
  CONSTRAINT data_records_quality_check check (quality_status in ('verified','reviewed','unverified','outdated') and (quality_score is null or quality_score between 0 and 100)),
  CONSTRAINT data_records_publication_check check (publication_status in ('draft','review_required','published','archived') and visibility in ('public','member','private','unlisted') and access_level in ('public','member','pro','paid','admin')),
  CONSTRAINT data_records_raw_source_fk foreign key (source_record_id, source_id) REFERENCES data_raw_records (id, source_id) on delete restrict
);

CREATE INDEX IF NOT EXISTS data_records_discovery_idx ON data_records (primary_category, publication_status, visibility, updated_at DESC);

insert into roles (code, name, description, system_role) values ('super_admin', 'Super Administrator', 'Explicitly bootstrapped platform owner.', 1), ('finance_admin', 'Finance Administrator', 'Payments, settlements, and tax administrator.', 1), ('content_admin', 'Content Administrator', 'Content, moderation, and data administrator.', 1), ('support_admin', 'Support Administrator', 'Member support administrator.', 1), ('security_admin', 'Security Administrator', 'Security and audit administrator.', 1) on conflict (code) do nothing;

CREATE TABLE IF NOT EXISTS permissions (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  risk_level TEXT NOT NULL DEFAULT 'low' check (risk_level in ('low', 'medium', 'high', 'critical')),
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id TEXT NOT NULL REFERENCES roles (id) on delete cascade,
  permission_code TEXT NOT NULL REFERENCES permissions (code) on delete restrict,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  granted_by TEXT,
  primary key (role_id, permission_code)
);

insert into permissions (code, description, risk_level) values ('admin.access', 'Access the administrator application.', 'high'), ('members.read', 'Read member administration records.', 'medium'), ('members.manage', 'Manage member account state.', 'high'), ('roles.manage', 'Assign and revoke administrator roles.', 'critical'), ('content.moderate', 'Moderate user and service content.', 'high'), ('data.read', 'Read DATA pipeline administration records.', 'medium'), ('data.manage', 'Manage DATA pipeline state.', 'high'), ('legal.manage', 'Manage legal documents and consent versions.', 'high'), ('security.read', 'Read security events and administrator audit logs.', 'high'), ('security.manage', 'Manage security controls and response state.', 'critical'), ('finance.read', 'Read payment, settlement, and tax records.', 'high'), ('finance.manage', 'Manage payment, settlement, and tax state.', 'critical'), ('settings.manage', 'Manage service-wide settings.', 'critical') on conflict (code) do nothing;

CREATE TABLE IF NOT EXISTS admin_audit_logs (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  actor_user_id TEXT,
  actor_role TEXT NOT NULL check (length(actor_role) between 1 and 64),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT check (resource_id is null or length(resource_id) <= 256),
  target_user_id TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  ip_address_hash TEXT check (ip_address_hash is null or length(ip_address_hash) <= 128),
  user_agent TEXT check (user_agent is null or length(user_agent) <= 512),
  request_id TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS admin_audit_logs_actor_created_idx ON admin_audit_logs (actor_user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS admin_audit_logs_target_created_idx ON admin_audit_logs (target_user_id, created_at DESC) WHERE target_user_id is not null;;

CREATE INDEX IF NOT EXISTS admin_audit_logs_resource_created_idx ON admin_audit_logs (resource_type, resource_id, created_at DESC);

insert into roles (code, name, description, system_role) values ('center_manager', 'Center Manager', 'Manages one or more explicitly assigned centers.', 1), ('center_staff', 'Center Staff', 'Uses explicitly granted capabilities within assigned centers.', 1) on conflict (code) do nothing;

insert into permissions (code, description, risk_level, is_active) values ('center.read', 'Read an authorized center tenant.', 'medium', 1), ('center.create', 'Create a center tenant.', 'critical', 1), ('center.update', 'Update an authorized center tenant.', 'high', 1), ('center.assign_manager', 'Assign or remove center managers.', 'critical', 1), ('center.manage_staff', 'Assign, suspend, or remove center staff.', 'high', 1), ('center.suspend', 'Suspend an active center.', 'critical', 1), ('center.audit', 'Read center-scoped administrative audit events.', 'high', 1) on conflict (code) do update set is_active = 1;

CREATE TABLE IF NOT EXISTS center_role_permissions (
  center_role TEXT NOT NULL REFERENCES roles (code) on delete restrict,
  permission_code TEXT NOT NULL REFERENCES permissions (code) on delete restrict,
  primary key (center_role, permission_code),
  CONSTRAINT center_role_permissions_role_check check (center_role in ('center_manager', 'center_staff')),
  CONSTRAINT center_role_permissions_scope_check check (permission_code like 'center.%')
);

insert into center_role_permissions (center_role, permission_code) values ('center_manager', 'center.read'), ('center_manager', 'center.update'), ('center_manager', 'center.manage_staff'), ('center_manager', 'center.audit'), ('center_staff', 'center.read');

CREATE TABLE IF NOT EXISTS centers (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  center_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  region TEXT,
  metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT centers_type_check check (center_type in ('physical', 'digital', 'partner')),
  CONSTRAINT centers_status_check check (status in ('pending', 'active', 'suspended', 'closed'))
);

CREATE TABLE IF NOT EXISTS center_memberships (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  center_id TEXT NOT NULL REFERENCES centers (id) on delete cascade,
  user_id TEXT NOT NULL REFERENCES profiles (id) on delete cascade,
  center_role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  assigned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  assigned_by TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT center_memberships_role_check check (center_role in ('center_manager', 'center_staff')),
  CONSTRAINT center_memberships_status_check check (status in ('active', 'suspended', 'ended')),
  CONSTRAINT center_memberships_center_user_key unique (center_id, user_id)
);

CREATE TABLE IF NOT EXISTS center_membership_permissions (
  membership_id TEXT NOT NULL REFERENCES center_memberships (id) on delete cascade,
  permission_code TEXT NOT NULL REFERENCES permissions (code) on delete restrict,
  granted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  granted_by TEXT,
  primary key (membership_id, permission_code),
  CONSTRAINT center_membership_permissions_scope_check check (permission_code like 'center.%')
);

CREATE INDEX IF NOT EXISTS centers_status_type_idx ON centers (status, center_type);

CREATE INDEX IF NOT EXISTS center_memberships_user_active_idx ON center_memberships (user_id, center_id) WHERE status = 'active';;

CREATE INDEX IF NOT EXISTS center_memberships_center_role_active_idx ON center_memberships (center_id, center_role, user_id) WHERE status = 'active';;

CREATE TABLE IF NOT EXISTS reporters (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  profile_id TEXT NOT NULL UNIQUE REFERENCES profiles (id) on delete restrict,
  center_id TEXT REFERENCES centers (id) on delete set null,
  display_name TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' check (verification_status in ('pending','verified','suspended','revoked')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS news_articles (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  reporter_id TEXT NOT NULL REFERENCES reporters (id) on delete restrict,
  author_profile_id TEXT NOT NULL REFERENCES profiles (id) on delete restrict,
  center_id TEXT REFERENCES centers (id) on delete set null,
  slug TEXT NOT NULL UNIQUE,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  body TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '{}',
  original_locale TEXT NOT NULL check (original_locale in ('ko','en','ja','zh-CN','es','de','fr','vi')),
  workflow_status TEXT NOT NULL DEFAULT 'REPORTER_DRAFT' check (workflow_status in ( 'REPORTER_DRAFT','SOURCE_CHECK','FACT_CHECK','DUPLICATE_CHECK','SEO_AEO_GEO_CHECK','EDITOR_REVIEW', 'APPROVED','ORIGINAL_PUBLISHED','TRANSLATION_SELECTION','TRANSLATION','TRANSLATION_REVIEW', 'GLOBAL_PUBLISHED','AD_ELIGIBILITY','PERFORMANCE_TRACKING','REPORTER_REWARD','CORRECTION_REQUIRED','ARCHIVED')),
  content_status TEXT NOT NULL DEFAULT 'DRAFT' check (content_status in ('DRAFT','APPROVED','PUBLISHED','PRIVATE','ARCHIVED')),
  ad_eligible INTEGER NOT NULL DEFAULT 0,
  ad_policy_status TEXT NOT NULL DEFAULT 'NOT_ELIGIBLE' check (ad_policy_status in ('NOT_ELIGIBLE','REVIEW_REQUIRED','ELIGIBLE','BLOCKED','DISABLED')),
  source_version INTEGER NOT NULL DEFAULT 1 check (source_version > 0),
  published_at TEXT,
  archived_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT news_publication_consistency check (content_status <> 'PUBLISHED' or published_at is not null)
);

CREATE TABLE IF NOT EXISTS article_sources (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete cascade,
  source_type TEXT NOT NULL check (source_type in ('official','public_data','direct_interview','company_release','primary_source','other')),
  source_url TEXT,
  source_title TEXT,
  verification_status TEXT NOT NULL DEFAULT 'SOURCE_REQUIRED' check (verification_status in ('SOURCE_REQUIRED','SOURCE_SUBMITTED','SOURCE_VERIFIED','SOURCE_REJECTED')),
  verified_by TEXT REFERENCES profiles (id) on delete set null,
  verified_at TEXT,
  evidence_metadata TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS article_reviews (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete cascade,
  review_type TEXT NOT NULL check (review_type in ('SOURCE','FACT','DUPLICATE','SEARCH','EDITOR','TRANSLATION','POLICY')),
  reviewer_id TEXT NOT NULL REFERENCES profiles (id) on delete restrict,
  decision TEXT NOT NULL,
  reason TEXT,
  evidence_reference TEXT,
  policy_version TEXT NOT NULL,
  reviewed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(article_id, review_type, reviewed_at)
);

CREATE TABLE IF NOT EXISTS article_translations (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete cascade,
  original_locale TEXT NOT NULL,
  target_locale TEXT NOT NULL check (target_locale in ('ko','en','ja','zh-CN','es','de','fr','vi')),
  source_version INTEGER NOT NULL check (source_version > 0),
  translation_version INTEGER NOT NULL DEFAULT 1 check (translation_version > 0),
  translation_status TEXT NOT NULL DEFAULT 'NOT_STARTED' check (translation_status in ('NOT_STARTED','DRAFT','MACHINE_TRANSLATED','REVIEW_REQUIRED','REVIEWED','APPROVED','PUBLISHED','OUTDATED','REJECTED')),
  translator TEXT REFERENCES profiles (id) on delete set null,
  reviewer TEXT REFERENCES profiles (id) on delete set null,
  headline TEXT,
  summary TEXT,
  body TEXT,
  approved_at TEXT,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(article_id, target_locale),
  check (target_locale <> original_locale),
  check (translation_status <> 'PUBLISHED' or approved_at is not null)
);

CREATE TABLE IF NOT EXISTS article_corrections (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete restrict,
  reason TEXT NOT NULL,
  before_version INTEGER NOT NULL,
  after_version INTEGER NOT NULL,
  requested_by TEXT NOT NULL REFERENCES profiles (id) on delete restrict,
  reviewed_by TEXT REFERENCES profiles (id) on delete set null,
  corrected_at TEXT,
  status TEXT NOT NULL DEFAULT 'CORRECTION_REQUIRED' check (status in ('CORRECTION_REQUIRED','EDITOR_REVIEW','CORRECTED','REPUBLISHED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  check (after_version > before_version)
);

CREATE TABLE IF NOT EXISTS article_metrics (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete cascade,
  period TEXT range NOT NULL,
  locale TEXT NOT NULL,
  country TEXT,
  organic_sessions INTEGER NOT NULL DEFAULT 0 check (organic_sessions >= 0),
  engagement_quality NUMERIC,
  content_quality NUMERIC,
  search_performance NUMERIC,
  freshness NUMERIC,
  policy_compliance NUMERIC,
  source TEXT NOT NULL,
  confirmed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(article_id, period, locale, source)
);

CREATE TABLE IF NOT EXISTS reporter_performance (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  reporter_id TEXT NOT NULL REFERENCES reporters (id) on delete restrict,
  period TEXT range NOT NULL,
  grade TEXT NOT NULL check (grade in ('STARTER','ACTIVE','PRO','EXPERT','MASTER')),
  grade_multiplier NUMERIC NOT NULL check (grade_multiplier > 0),
  performance_score NUMERIC NOT NULL check (performance_score between 0 and 100),
  weighted_score NUMERIC NOT NULL check (weighted_score >= 0),
  policy_version TEXT NOT NULL,
  evidence_reference TEXT,
  calculated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(reporter_id, period, policy_version)
);

CREATE TABLE IF NOT EXISTS reporter_reward_attributions (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  reporter_id TEXT NOT NULL REFERENCES reporters (id) on delete restrict,
  article_id TEXT REFERENCES news_articles (id) on delete restrict,
  period TEXT range NOT NULL,
  reward_pool_minor INTEGER NOT NULL DEFAULT 0 check (reward_pool_minor >= 0),
  calculated_reward_minor INTEGER NOT NULL DEFAULT 0 check (calculated_reward_minor >= 0),
  approved_reward_minor INTEGER,
  paid_reward_minor INTEGER,
  policy_mode TEXT NOT NULL DEFAULT 'PERFORMANCE_REWARD' check (policy_mode in ('PERFORMANCE_REWARD','GOOGLE_APPROVED_REVENUE_SHARE','ADSENSE_FOR_PLATFORMS')),
  reward_status TEXT NOT NULL DEFAULT 'CALCULATED' check (reward_status in ('CALCULATED','REWARD_HOLD','APPROVED','PAID')),
  policy_version TEXT NOT NULL,
  evidence_reference TEXT,
  calculated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  approved_at TEXT,
  approved_by TEXT REFERENCES profiles (id) on delete set null,
  unique(reporter_id, article_id, period, policy_version)
);

CREATE TABLE IF NOT EXISTS news_audit_events (
  event_id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  event_type TEXT NOT NULL,
  actor_id TEXT REFERENCES profiles (id) on delete set null,
  actor_role TEXT,
  object_type TEXT NOT NULL,
  object_id TEXT,
  cause TEXT,
  previous_status TEXT,
  new_status TEXT,
  evidence TEXT NOT NULL DEFAULT '{}',
  policy_version TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS news_articles_status_idx ON news_articles (workflow_status, updated_at);

CREATE INDEX IF NOT EXISTS news_articles_public_idx ON news_articles (original_locale, published_at) WHERE content_status = 'PUBLISHED' and archived_at is null;;

CREATE INDEX IF NOT EXISTS article_translations_lookup_idx ON article_translations (target_locale, translation_status, article_id);

CREATE INDEX IF NOT EXISTS article_metrics_period_idx ON article_metrics (period, article_id);

CREATE INDEX IF NOT EXISTS news_audit_object_idx ON news_audit_events (object_type, object_id, created_at);

CREATE TABLE IF NOT EXISTS news_article_disclosures (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete restrict,
  reporter_id TEXT NOT NULL REFERENCES reporters (id) on delete restrict,
  content_disclosure_type TEXT NOT NULL check (content_disclosure_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PARTNER_CONTENT')),
  compensation_received INTEGER NOT NULL,
  compensation_type TEXT,
  commercial_relationship INTEGER NOT NULL,
  press_material_received INTEGER NOT NULL,
  affiliate_link_present INTEGER NOT NULL,
  declared_content_type TEXT NOT NULL check (declared_content_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PARTNER_CONTENT')),
  commercial_risk_score INTEGER NOT NULL DEFAULT 0 check (commercial_risk_score between 0 and 100),
  commercial_review_status TEXT NOT NULL DEFAULT 'PENDING' check (commercial_review_status in ('PENDING','REVIEW_REQUIRED','PASS','BLOCKED')),
  policy_version TEXT NOT NULL,
  declared_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  locked_by_editor TEXT REFERENCES profiles (id) on delete set null,
  verified_at TEXT,
  verified_by TEXT REFERENCES profiles (id) on delete set null,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(article_id, declared_at)
);

CREATE TABLE IF NOT EXISTS news_clean_reporter_attestations (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete restrict,
  reporter_id TEXT NOT NULL REFERENCES reporters (id) on delete restrict,
  article_version INTEGER NOT NULL check (article_version > 0),
  policy_version TEXT NOT NULL,
  commercial_disclosure_confirmed INTEGER NOT NULL,
  fact_accuracy_confirmed INTEGER NOT NULL,
  source_accuracy_confirmed INTEGER NOT NULL,
  copyright_confirmed INTEGER NOT NULL,
  editorial_policy_confirmed INTEGER NOT NULL,
  accepted INTEGER NOT NULL DEFAULT 0,
  accepted_at TEXT,
  status TEXT NOT NULL DEFAULT 'VALID' check (status in ('VALID','STALE','REVOKED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique(article_id, reporter_id, article_version, policy_version),
  check (not accepted or accepted_at is not null),
  check (not accepted or (commercial_disclosure_confirmed and fact_accuracy_confirmed and source_accuracy_confirmed and copyright_confirmed and editorial_policy_confirmed))
);

CREATE TABLE IF NOT EXISTS news_attributions (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  article_id TEXT NOT NULL REFERENCES news_articles (id) on delete restrict,
  article_author_id TEXT REFERENCES profiles (id) on delete set null,
  anonymous_visitor_ref TEXT,
  session_ref TEXT,
  first_touch_reporter_id TEXT REFERENCES reporters (id) on delete set null,
  last_content_reporter_id TEXT REFERENCES reporters (id) on delete set null,
  share_referrer_id TEXT,
  conversion_id TEXT,
  conversion_type TEXT,
  attribution_model_version TEXT NOT NULL,
  contribution_score NUMERIC NOT NULL DEFAULT 0 check (contribution_score >= 0),
  reward_status TEXT NOT NULL DEFAULT 'EVIDENCE_ONLY' check (reward_status in ('EVIDENCE_ONLY','REVIEW_REQUIRED','REWARD_HOLD')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS news_disclosures_article_idx ON news_article_disclosures (article_id, created_at DESC);

CREATE INDEX IF NOT EXISTS news_attestations_article_version_idx ON news_clean_reporter_attestations (article_id, article_version, status);

CREATE INDEX IF NOT EXISTS news_attributions_article_session_idx ON news_attributions (article_id, session_ref, created_at);

CREATE TABLE IF NOT EXISTS sponsor_slot_settings (
  slot_id TEXT PRIMARY KEY,
  reserve_price_krw INTEGER NOT NULL check (reserve_price_krw between 0 and 100000000),
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS sponsor_bids (
  id TEXT PRIMARY KEY,
  slot_id TEXT NOT NULL,
  site TEXT NOT NULL DEFAULT 'BIZAITO',
  target_month TEXT NOT NULL,
  amount_krw INTEGER NOT NULL check (amount_krw between 1000 and 100000000),
  business_name TEXT NOT NULL,
  manager_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  landing_url TEXT NOT NULL,
  industry TEXT NOT NULL,
  screening_result TEXT NOT NULL check (screening_result in ('PASS', 'REVIEW', 'BLOCK')),
  screening_reason TEXT,
  screening_keywords TEXT NOT NULL DEFAULT '{}',
  bidder_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'ACTIVE' check (status in ('ACTIVE', 'SUPERSEDED', 'WITHDRAWN', 'WON', 'LOST', 'DISQUALIFIED')),
  terms_version TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS sponsor_bids_slot_month ON sponsor_bids (slot_id, target_month, status);

CREATE INDEX IF NOT EXISTS sponsor_bids_bidder ON sponsor_bids (bidder_key, created_at DESC);

CREATE TABLE IF NOT EXISTS sponsor_awards (
  id TEXT PRIMARY KEY,
  slot_id TEXT NOT NULL,
  target_month TEXT NOT NULL,
  bid_id TEXT NOT NULL REFERENCES sponsor_bids (id),
  rank INTEGER NOT NULL check (rank between 1 and 99),
  status TEXT NOT NULL check (status in ('PENDING_PAYMENT', 'PAID', 'APPROVED', 'PUBLISHED', 'FORFEITED', 'REJECTED')),
  payment_due_at TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT sponsor_awards_one_per_rank unique (slot_id, target_month, rank)
);

CREATE INDEX IF NOT EXISTS sponsor_awards_month ON sponsor_awards (target_month, status);

CREATE TABLE IF NOT EXISTS sponsor_notifications (
  id TEXT PRIMARY KEY,
  bid_id TEXT NOT NULL REFERENCES sponsor_bids (id) on delete cascade,
  slot_id TEXT NOT NULL,
  target_month TEXT NOT NULL,
  kind TEXT NOT NULL check (kind in ('OUTBID', 'WIN', 'SUCCESSION', 'PAYMENT_DUE', 'PUBLISHED')),
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  delivery TEXT NOT NULL DEFAULT 'queued' check (delivery in ('send', 'queued', 'failed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  sent_at TEXT
);

CREATE INDEX IF NOT EXISTS sponsor_notifications_month ON sponsor_notifications (target_month, delivery);

CREATE TABLE IF NOT EXISTS store_products (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  sku TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  price_krw INTEGER NOT NULL check (price_krw >= 0),
  vat_included INTEGER NOT NULL DEFAULT 1,
  description TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' check (status in ('draft', 'live', 'hidden')),
  file_path TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE TABLE IF NOT EXISTS store_orders (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  order_no TEXT NOT NULL UNIQUE,
  items TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  amount_krw INTEGER NOT NULL check (amount_krw >= 0),
  status TEXT NOT NULL DEFAULT 'PENDING' check (status in ('PENDING', 'PAID', 'FAILED', 'CANCELLED', 'REFUNDED')),
  pg_provider TEXT check (pg_provider in ('portone', 'toss')),
  pg_payment_id TEXT UNIQUE,
  paid_at TEXT,
  refund_reason TEXT,
  consent_marketing INTEGER NOT NULL DEFAULT 0,
  consent_withdrawal_limited INTEGER NOT NULL DEFAULT 0,
  consent_privacy INTEGER NOT NULL DEFAULT 0,
  is_test INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS store_orders_email_idx ON store_orders (buyer_email);

CREATE INDEX IF NOT EXISTS store_orders_status_created_idx ON store_orders (status, created_at DESC);

CREATE TABLE IF NOT EXISTS store_downloads (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  order_id TEXT NOT NULL REFERENCES store_orders (id) on delete restrict,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  max_uses INTEGER NOT NULL DEFAULT 3 check (max_uses > 0),
  used_count INTEGER NOT NULL DEFAULT 0 check (used_count >= 0),
  last_ip TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT store_downloads_used_within_max check (used_count <= max_uses)
);

CREATE INDEX IF NOT EXISTS store_downloads_order_idx ON store_downloads (order_id);

CREATE TABLE IF NOT EXISTS store_order_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id TEXT NOT NULL REFERENCES store_orders (id) on delete restrict,
  event TEXT NOT NULL,
  payload TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS store_order_events_order_idx ON store_order_events (order_id, created_at);

insert into store_products (sku, slug, title, price_krw, vat_included, status, file_path, description) values ('AUTODB-2026-SET', 'autodb-master', '오토디비 마스터 — 전자책 세트', 39000, 1, 'live', 'assets/store/autodb-master-2026-12-05.pdf', '{"kind":"ebook"}'), ('AUTODB-2026-COACH', 'autodb-coach', '오토디비 마스터 + 30분 1:1 진단', 99000, 1, 'live', 'assets/store/autodb-master-2026-12-05.pdf', '{"kind":"coaching"}'), ('AUTODB-2026-FUNNEL', 'autodb-funnel', '퍼널 페이지 + DB 수집·자동 발송 세팅 대행', 600000, 1, 'live', null, '{"kind":"service"}'), ('AUTODB-2026-ACADEMY', 'autodb-academy', '1인 자동화 창업반', 1900000, 1, 'live', null, '{"kind":"academy"}') on conflict (sku) do nothing;

CREATE TABLE IF NOT EXISTS seller_products (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  slug TEXT NOT NULL UNIQUE,
  seller_name TEXT NOT NULL,
  seller_email TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL check (category in ('saas', 'agent', 'ebook', 'template', 'course', 'pwa', 'service')),
  tagline TEXT NOT NULL,
  description TEXT NOT NULL,
  service_url TEXT,
  file_url TEXT,
  file_name TEXT,
  logo_url TEXT,
  thumbnail_url TEXT,
  detail_images TEXT NOT NULL DEFAULT '[]',
  price_krw INTEGER NOT NULL check (price_krw = 0 or price_krw >= 9900),
  affiliate_rate NUMERIC NOT NULL DEFAULT 0 check (affiliate_rate >= 0 and affiliate_rate <= 0.8),
  affiliate_rate_updated_at TEXT,
  affiliate_rate_changes TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'live' check (status in ('live', 'hidden')),
  hidden_reason TEXT,
  report_count INTEGER NOT NULL DEFAULT 0 check (report_count >= 0),
  download_count INTEGER NOT NULL DEFAULT 0 check (download_count >= 0),
  purchase_count INTEGER NOT NULL DEFAULT 0 check (purchase_count >= 0),
  popularity_score INTEGER NOT NULL DEFAULT 0 check (popularity_score >= 0 and popularity_score <= 100),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  CONSTRAINT seller_products_asset_or_url check (file_url is not null or service_url is not null)
);

CREATE INDEX IF NOT EXISTS seller_products_status_created_idx ON seller_products (status, created_at DESC);

CREATE INDEX IF NOT EXISTS seller_products_seller_idx ON seller_products (seller_email, created_at DESC);

CREATE INDEX IF NOT EXISTS seller_products_category_idx ON seller_products (category);

CREATE TABLE IF NOT EXISTS seller_product_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_slug TEXT NOT NULL,
  reason TEXT NOT NULL,
  reporter_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (product_slug, reporter_hash)
);

CREATE INDEX IF NOT EXISTS seller_product_reports_slug_idx ON seller_product_reports (product_slug);

CREATE TABLE IF NOT EXISTS seller_downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_slug TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS seller_downloads_slug_email_idx ON seller_downloads (product_slug, buyer_email);

CREATE TABLE IF NOT EXISTS seller_inquiry_threads (
  id TEXT PRIMARY KEY,
  product_slug TEXT NOT NULL,
  product_title TEXT NOT NULL,
  seller_email TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' check (status in ('open', 'closed')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS seller_threads_product_idx ON seller_inquiry_threads (product_slug, updated_at DESC);

CREATE INDEX IF NOT EXISTS seller_threads_seller_idx ON seller_inquiry_threads (seller_email, updated_at DESC);

CREATE TABLE IF NOT EXISTS seller_inquiry_messages (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL REFERENCES seller_inquiry_threads (id) on delete cascade,
  role TEXT NOT NULL check (role in ('seller', 'buyer')),
  body TEXT NOT NULL,
  masked TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);

CREATE INDEX IF NOT EXISTS seller_messages_thread_idx ON seller_inquiry_messages (thread_id, created_at);

CREATE TABLE IF NOT EXISTS seller_reviews (
  id TEXT PRIMARY KEY,
  product_slug TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  rating INTEGER NOT NULL check (rating between 1 and 5),
  body TEXT NOT NULL,
  verified INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  unique (product_slug, buyer_email)
);

CREATE INDEX IF NOT EXISTS seller_reviews_slug_idx ON seller_reviews (product_slug, created_at DESC);

-- updated_at 자동 갱신(Supabase 트리거 대체)
CREATE TRIGGER IF NOT EXISTS profiles_touch_updated_at AFTER UPDATE ON profiles FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE profiles SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS legal_documents_touch_updated_at AFTER UPDATE ON legal_documents FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE legal_documents SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS referral_profiles_touch_updated_at AFTER UPDATE ON referral_profiles FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE referral_profiles SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id = NEW.user_id; END;
CREATE TRIGGER IF NOT EXISTS referrals_touch_updated_at AFTER UPDATE ON referrals FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE referrals SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS credit_rules_touch_updated_at AFTER UPDATE ON credit_rules FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE credit_rules SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS credit_accounts_touch_updated_at AFTER UPDATE ON credit_accounts FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE credit_accounts SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS crm_customers_touch_updated_at AFTER UPDATE ON crm_customers FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE crm_customers SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS crm_leads_touch_updated_at AFTER UPDATE ON crm_leads FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE crm_leads SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS crm_contact_permissions_touch_updated_at AFTER UPDATE ON crm_contact_permissions FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE crm_contact_permissions SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS sales_activities_touch_updated_at AFTER UPDATE ON sales_activities FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE sales_activities SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS activity_schedule_rules_touch_updated_at AFTER UPDATE ON activity_schedule_rules FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE activity_schedule_rules SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS customer_groups_touch_updated_at AFTER UPDATE ON customer_groups FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE customer_groups SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS communication_templates_touch_updated_at AFTER UPDATE ON communication_templates FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE communication_templates SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS communication_policies_touch_updated_at AFTER UPDATE ON communication_policies FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE communication_policies SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE user_id = NEW.user_id; END;
CREATE TRIGGER IF NOT EXISTS communication_campaigns_touch_updated_at AFTER UPDATE ON communication_campaigns FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE communication_campaigns SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS communication_automation_rules_touch_updated_at AFTER UPDATE ON communication_automation_rules FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE communication_automation_rules SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS calendar_connections_touch_updated_at AFTER UPDATE ON calendar_connections FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE calendar_connections SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS external_calendars_touch_updated_at AFTER UPDATE ON external_calendars FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE external_calendars SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS account_recovery_contacts_touch_updated_at AFTER UPDATE ON account_recovery_contacts FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE account_recovery_contacts SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS data_sources_touch_updated_at AFTER UPDATE ON data_sources FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE data_sources SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS data_records_touch_updated_at AFTER UPDATE ON data_records FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE data_records SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS centers_touch_updated_at AFTER UPDATE ON centers FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE centers SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS center_memberships_touch_updated_at AFTER UPDATE ON center_memberships FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE center_memberships SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS reporters_touch_updated_at AFTER UPDATE ON reporters FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE reporters SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS news_articles_touch_updated_at AFTER UPDATE ON news_articles FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE news_articles SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS article_translations_touch_updated_at AFTER UPDATE ON article_translations FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE article_translations SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS news_article_disclosures_touch_updated_at AFTER UPDATE ON news_article_disclosures FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE news_article_disclosures SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS news_attributions_touch_updated_at AFTER UPDATE ON news_attributions FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE news_attributions SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS sponsor_slot_settings_touch_updated_at AFTER UPDATE ON sponsor_slot_settings FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE sponsor_slot_settings SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE slot_id = NEW.slot_id; END;
CREATE TRIGGER IF NOT EXISTS sponsor_awards_touch_updated_at AFTER UPDATE ON sponsor_awards FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE sponsor_awards SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS store_products_touch_updated_at AFTER UPDATE ON store_products FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE store_products SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS store_orders_touch_updated_at AFTER UPDATE ON store_orders FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE store_orders SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS seller_products_touch_updated_at AFTER UPDATE ON seller_products FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE seller_products SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
CREATE TRIGGER IF NOT EXISTS seller_inquiry_threads_touch_updated_at AFTER UPDATE ON seller_inquiry_threads FOR EACH ROW WHEN NEW.updated_at = OLD.updated_at BEGIN UPDATE seller_inquiry_threads SET updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = NEW.id; END;
