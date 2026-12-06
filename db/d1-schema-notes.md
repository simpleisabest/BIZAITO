# BIZAITO — D1 스키마 변환 노트

Supabase(PostgreSQL) 스키마를 Cloudflare D1(SQLite)로 옮기면서
SQLite에 존재하지 않는 기능을 어떻게 처리했는지 기록한다.

## 옮긴 것
- 테이블 77개: profiles, roles, user_roles, legal_documents, consent_records, referral_levels, referral_profiles, referrals, referral_event_types, referral_events, credit_rules, credit_accounts, credit_transactions, sales_event_types, sales_pipeline_stages, crm_customers, crm_leads, crm_contact_permissions, sales_activities, activity_reminders, member_notifications, activity_schedule_rules, ai_sales_recommendations, communication_channels, crm_customer_dates, customer_groups, customer_group_members, communication_templates, communication_policies, communication_campaigns, communication_recipients, communication_automation_rules, calendar_connector_registry, calendar_connections, external_calendars, external_event_mappings, calendar_connector_audit, member_activity_events, account_recovery_contacts, account_recovery_challenges, data_sources, data_raw_records, data_records, permissions, role_permissions, admin_audit_logs, center_role_permissions, centers, center_memberships, center_membership_permissions, reporters, news_articles, article_sources, article_reviews, article_translations, article_corrections, article_metrics, reporter_performance, reporter_reward_attributions, news_audit_events, news_article_disclosures, news_clean_reporter_attestations, news_attributions, sponsor_slot_settings, sponsor_bids, sponsor_awards, sponsor_notifications, store_products, store_orders, store_downloads, store_order_events, seller_products, seller_product_reports, seller_downloads, seller_inquiry_threads, seller_inquiry_messages, seller_reviews
- 인덱스 55개
- 초기 데이터 INSERT 12건

## 옮기지 못한 것 (앱 코드에서 대체 구현 필요)
### function (56)
- `public.set_current_timestamp_updated_at()`
- `public.begin_signup(signup_provider_value text)`
- `public.get_required_consent_state()`
- `public.complete_signup(signup_provider_value text)`
- `public.complete_signup(signup_provider_value text, email_advertising_accepted boolean default false, sms_advertising_accepted boolean default false)`
- `public.delete_own_account_local()`
- `public.prevent_referral_cycle()`
- `public.ensure_member_financial_foundation()`
- `public.claim_direct_referral(code_value text, source_value text default null, campaign_value text default null)`
- `public.get_credit_balance()`
- `public.create_crm_customer(display_name_value text, email_value text default null, phone_value text default null, company_value text default null, source_value text default null)`
- `public.create_sales_activity(customer_id_value uuid,event_type_code_value text,title_value text,description_value text,start_at_value timestamptz,end_at_value timestamptz default null,priority_value text default 'normal',source_value text default 'manual',next_action_value text default null,next_act`
- `public.update_sales_activity(activity_id_value uuid,title_value text,start_at_value timestamptz,end_at_value timestamptz,status_value text,priority_value text,result_value text default null,next_action_value text default null,next_action_at_value timestamptz default null)`
- `public.create_customer_group(name_value text,description_value text default null,customer_ids_value uuid[] default '{}')`
- `public.create_communication_template(name_value text,category_value text,channel_value text,subject_value text,body_value text)`
- `public.create_communication_campaign(name_value text,channel_value text,audience_type_value text,customer_ids_value uuid[] default '{}',group_id_value uuid default null,template_id_value uuid default null,subject_value text default null,body_value text default '',scheduled_at_value timestamptz defau`
- `public.record_communication_delivery(recipient_id_value uuid,status_value text,failure_code_value text default null)`
- `public.create_communication_automation(name_value text,trigger_type_value text,trigger_config_value jsonb,audience_type_value text,group_id_value uuid,channel_value text,template_id_value uuid,next_run_at_value timestamptz default null)`
- `public.notify_communication_schedule()`
- `public.record_communication_delivery(recipient_id_value uuid,status_value text,failure_code_value text default null)`
- `public.get_calendar_connection_statuses()`
- `public.store_google_calendar_connection(access_token_value text,refresh_token_value text,scopes_value text[],expires_at_value timestamptz,account_id_value text default null,account_label_value text default null)`
- `public.get_google_calendar_token_ciphertext()`
- `public.replace_external_calendars(connection_id_value uuid,calendars_value jsonb)`
- `public.set_external_calendar_selected(calendar_record_id_value uuid,selected_value boolean)`
- `public.import_google_calendar_event(calendar_record_id_value uuid,external_event_id_value text,title_value text,description_value text,start_at_value timestamptz,end_at_value timestamptz,external_updated_at_value timestamptz,etag_value text,location_value text,attendee_summary_value jsonb,provider_r`
- `public.link_external_event_customer(activity_id_value uuid,customer_id_value uuid)`
- `public.disconnect_calendar_connection(provider_value text)`
- `public.set_calendar_connection_status(provider_value text,status_value text,error_code_value text default null)`
- `public.enable_external_event_reminder(activity_id_value uuid,offset_minutes_value integer)`
- `public.set_calendar_connection_status(provider_value text,status_value text,error_code_value text default null)`
- `public.record_member_activity(event_type_value text, dedupe_key_value text, source_value text default 'system', metadata_value jsonb default '{}'::jsonb)`
- `public.get_public_profile_by_referral(code_value text)`
- `public.complete_signup(signup_provider_value text, email_advertising_accepted boolean default false, sms_advertising_accepted boolean default false)`
- `public.set_optional_consent(consent_type_value text, agreed_value boolean, signup_provider_value text)`
- `public.protect_account_recovery_contact()`
- `public.consume_account_recovery_challenge(challenge_id_value uuid, token_hash_value text, purpose_value text, expected_user_id_value uuid default null)`
- `public.get_public_profile_by_referral(code_value text)`
- `public.has_admin_permission(permission_code_value text)`
- `public.get_current_admin_context()`
- `private.write_admin_audit_event(actor_user_id_value uuid, actor_role_value text, action_value text, resource_type_value text, resource_id_value text default null, target_user_id_value uuid default null, metadata_value jsonb default '{}'::jsonb, ip_address_hash_value text default null, user_agent_val`
- `private.protect_last_super_admin()`
- `public.bootstrap_super_admin(target_user_id uuid, approval_reference text)`
- `public.has_center_permission(requested_center_id uuid, permission_code_value text)`
- `private.write_center_audit_event(actor_user_id_value uuid, actor_role_value text, action_value text, center_id_value uuid, target_user_id_value uuid default null, metadata_value jsonb default '{}'::jsonb)`
- `public.get_current_center_context(requested_center_id uuid)`
- `public.get_accessible_centers()`
- `public.assign_center_membership(requested_center_id uuid, target_user_id uuid, requested_center_role text, approval_reference text, requested_permission_codes text[] default array[]::text[])`
- `public.set_center_membership_status(requested_membership_id uuid, requested_status text, approval_reference text)`
- `private.protect_last_center_manager()`
- `private.require_manager_before_center_activation()`
- `public.get_current_admin_context()`
- `private.submit_news_article(article_id_value uuid, expected_version integer)`
- `private.approve_news_article(article_id_value uuid, reason_value text default null)`
- `private.publish_news_article(article_id_value uuid, reason_value text default null)`
- `public.store_order_events_block_mutation()`

### trigger (32)
- `public.profiles — create trigger profiles_set_updated_at before update on public.profiles for each`
- `public.legal_documents — create trigger legal_documents_set_updated_at before update on public.legal_docu`
- `public.referral_profiles — create trigger referral_profiles_set_updated_at before update on public.referral`
- `public.referrals — create trigger referrals_set_updated_at before update on public.referrals for ea`
- `public.referrals — create trigger referrals_prevent_cycle before insert or update of referrer_user_`
- `public.credit_rules — create trigger credit_rules_set_updated_at before update on public.credit_rules `
- `public.credit_accounts — create trigger credit_accounts_set_updated_at before update on public.credit_acc`
- `public.crm_customers — create trigger crm_customers_set_updated_at before update on public.crm_customer`
- `public.crm_leads — create trigger crm_leads_set_updated_at before update on public.crm_leads for ea`
- `public.crm_contact_permissions — create trigger crm_contact_permissions_set_updated_at before update on public.cr`
- `public.sales_activities — create trigger sales_activities_set_updated_at before update on public.sales_act`
- `public.activity_schedule_rules — create trigger activity_schedule_rules_set_updated_at before update on public.ac`
- `public.customer_groups — create trigger customer_groups_set_updated_at before update on public.customer_g`
- `public.communication_templates — create trigger communication_templates_set_updated_at before update on public.co`
- `public.communication_policies — create trigger communication_policies_set_updated_at before update on public.com`
- `public.communication_campaigns — create trigger communication_campaigns_set_updated_at before update on public.co`
- `public.communication_automation_rules — create trigger communication_automation_rules_set_updated_at before update on pu`
- `after — create trigger communication_campaign_schedule_notification after update of cale`
- `public.calendar_connections — create trigger calendar_connections_set_updated_at before update on public.calen`
- `public.external_calendars — create trigger external_calendars_set_updated_at before update on public.externa`
- `public.account_recovery_contacts — create trigger account_recovery_contacts_set_updated_at before update on public.`
- `public.account_recovery_contacts — create trigger account_recovery_contacts_protect before insert or update on publ`
- `public.data_sources — create trigger data_sources_set_updated_at before update on public.data_sources `
- `public.data_records — create trigger data_records_set_updated_at before update on public.data_records `
- `public.user_roles — drop trigger if exists protect_last_super_admin_assignment on public.user_roles;`
- `public.user_roles — create trigger protect_last_super_admin_assignment before update or delete on pu`
- `public.centers — create trigger centers_set_updated_at before update on public.centers for each r`
- `public.center_memberships — create trigger center_memberships_set_updated_at before update on public.center_`
- `public.center_memberships — create trigger protect_last_center_manager_assignment before update or delete on`
- `before — create trigger require_manager_before_center_activation before insert or update `
- `public.store_order_events — drop trigger if exists store_order_events_no_update on public.store_order_events`
- `public.store_order_events — create trigger store_order_events_no_update before update or delete on public.st`

### policy (77)
- `create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id);`
- `create policy legal_documents_read_published on public.legal_documents for select to authenticated using (status = 'published' and effective_date <= now());`
- `create policy consent_records_select_own on public.consent_records for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy referral_levels_read_active on public.referral_levels for select to authenticated using (status = 'active');`
- `create policy referral_profiles_read_own on public.referral_profiles for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy referrals_read_participating on public.referrals for select to authenticated using ((select auth.uid()) in (referrer_user_id, referred_user_id));`
- `create policy referral_event_types_read_active on public.referral_event_types for select to authenticated using (status = 'active');`
- `create policy referral_events_read_actor on public.referral_events for select to authenticated using ((select auth.uid()) = actor_user_id);`
- `create policy credit_accounts_read_own on public.credit_accounts for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy credit_transactions_read_own on public.credit_transactions for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy sales_event_types_read_active on public.sales_event_types for select to authenticated using(status='active');`
- `create policy sales_pipeline_stages_read_available on public.sales_pipeline_stages for select to authenticated using(status='active' and (owner_user_id is null `
- `create policy crm_customers_read_own on public.crm_customers for select to authenticated using(user_id=(select auth.uid()));`
- `create policy crm_leads_read_own on public.crm_leads for select to authenticated using(user_id=(select auth.uid()));`
- `create policy crm_contact_permissions_read_own on public.crm_contact_permissions for select to authenticated using(user_id=(select auth.uid()));`
- `create policy sales_activities_read_own on public.sales_activities for select to authenticated using(user_id=(select auth.uid()));`
- `create policy activity_reminders_read_own on public.activity_reminders for select to authenticated using(user_id=(select auth.uid()));`
- `create policy member_notifications_read_own on public.member_notifications for select to authenticated using(user_id=(select auth.uid()));`
- `create policy activity_schedule_rules_read_own on public.activity_schedule_rules for select to authenticated using(user_id=(select auth.uid()));`
- `create policy ai_sales_recommendations_read_own on public.ai_sales_recommendations for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_channels_read_active on public.communication_channels for select to authenticated using(status='active');`
- `create policy crm_customer_dates_read_own on public.crm_customer_dates for select to authenticated using(user_id=(select auth.uid()));`
- `create policy customer_groups_read_own on public.customer_groups for select to authenticated using(user_id=(select auth.uid()));`
- `create policy customer_group_members_read_own on public.customer_group_members for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_templates_read_own on public.communication_templates for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_policies_read_own on public.communication_policies for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_campaigns_read_own on public.communication_campaigns for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_recipients_read_own on public.communication_recipients for select to authenticated using(user_id=(select auth.uid()));`
- `create policy communication_automation_rules_read_own on public.communication_automation_rules for select to authenticated using(user_id=(select auth.uid()));`
- `create policy calendar_connector_registry_read on public.calendar_connector_registry for select to authenticated using(true);`
- `create policy calendar_connections_read_own on public.calendar_connections for select to authenticated using(user_id=(select auth.uid()));`
- `create policy external_calendars_read_own on public.external_calendars for select to authenticated using(user_id=(select auth.uid()));`
- `create policy external_event_mappings_read_own on public.external_event_mappings for select to authenticated using(user_id=(select auth.uid()));`
- `create policy calendar_connector_audit_read_own on public.calendar_connector_audit for select to authenticated using(user_id=(select auth.uid()));`
- `create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);`
- `create policy member_activity_events_read_own on public.member_activity_events for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy profile_avatars_select_own on storage.objects for select to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] =`
- `create policy profile_avatars_insert_own on storage.objects for insert to authenticated with check (bucket_id = 'profile-avatars' and (storage.foldername(name))`
- `create policy profile_avatars_update_own on storage.objects for update to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] =`
- `create policy profile_avatars_delete_own on storage.objects for delete to authenticated using (bucket_id = 'profile-avatars' and (storage.foldername(name))[1] =`
- `create policy profiles_public_read on public.profiles for select to anon, authenticated using (account_status = 'active' and username is not null);`
- `create policy account_recovery_contacts_select_own on public.account_recovery_contacts for select to authenticated using ((select auth.uid()) = user_id);`
- `create policy account_recovery_contacts_insert_own on public.account_recovery_contacts for insert to authenticated with check ( (select auth.uid()) = user_id an`
- `create policy account_recovery_contacts_update_own on public.account_recovery_contacts for update to authenticated using ((select auth.uid()) = user_id) with ch`
- `create policy data_sources_select_approved on public.data_sources for select to anon, authenticated using (is_active and collection_status = 'approved');`
- `create policy data_records_select_safe_public on public.data_records for select to anon, authenticated using ( publication_status = 'published' and visibility =`
- `drop policy if exists profiles_public_read on public.profiles;`
- `create policy admin_audit_logs_security_read on public.admin_audit_logs for select to authenticated using (public.has_admin_permission('security.read'));`
- `create policy centers_read_authorized on public.centers for select to authenticated using (public.has_center_permission(id, 'center.read'));`
- `create policy center_memberships_read_authorized on public.center_memberships for select to authenticated using ( public.has_center_permission(center_id, 'cente`
- `create policy center_membership_permissions_read_authorized on public.center_membership_permissions for select to authenticated using ( exists ( select 1 from p`
- `create policy reporters_self_select on public.reporters for select to authenticated using (profile_id = auth.uid() or public.has_admin_permission('content.moder`
- `create policy news_public_select on public.news_articles for select to anon, authenticated using (content_status = 'PUBLISHED' and workflow_status in ('ORIGINAL`
- `create policy news_reporter_select on public.news_articles for select to authenticated using (author_profile_id = auth.uid() or public.has_admin_permission('con`
- `create policy news_reporter_insert on public.news_articles for insert to authenticated with check (author_profile_id = auth.uid() and reporter_id in (select id `
- `create policy news_reporter_update_draft on public.news_articles for update to authenticated using (author_profile_id = auth.uid() and workflow_status in ('REPO`
- `create policy news_admin_manage on public.news_articles for all to authenticated using (public.has_admin_permission('content.moderate')) with check (public.has_`
- `create policy source_owner_select on public.article_sources for select to authenticated using (article_id in (select id from public.news_articles where author_p`
- `create policy source_owner_insert on public.article_sources for insert to authenticated with check (article_id in (select id from public.news_articles where aut`
- `create policy reviews_admin_select on public.article_reviews for select to authenticated using (reviewer_id = auth.uid() or article_id in (select id from public`
- `create policy translations_public_select on public.article_translations for select to anon, authenticated using (translation_status = 'PUBLISHED' and source_ver`
- `create policy translations_owner_select on public.article_translations for select to authenticated using (article_id in (select id from public.news_articles whe`
- `create policy corrections_owner_insert on public.article_corrections for insert to authenticated with check (requested_by = auth.uid() and article_id in (select`
- `create policy metrics_admin_select on public.article_metrics for select to authenticated using (public.has_admin_permission('data.read') or article_id in (selec`
- `create policy performance_self_select on public.reporter_performance for select to authenticated using (reporter_id in (select id from public.reporters where pr`
- `create policy rewards_self_select on public.reporter_reward_attributions for select to authenticated using (reporter_id in (select id from public.reporters wher`
- `create policy disclosure_reporter_select on public.news_article_disclosures for select to authenticated using (reporter_id in (select id from public.reporters w`
- `create policy disclosure_reporter_insert on public.news_article_disclosures for insert to authenticated with check (reporter_id in (select id from public.report`
- `create policy attestation_reporter_select on public.news_clean_reporter_attestations for select to authenticated using (reporter_id in (select id from public.re`
- `create policy attestation_reporter_insert on public.news_clean_reporter_attestations for insert to authenticated with check (reporter_id in (select id from publ`
- `create policy attribution_owner_select on public.news_attributions for select to authenticated using (article_author_id = auth.uid() or public.has_admin_permiss`
- `drop policy if exists store_products_public_read on public.store_products;`
- `create policy store_products_public_read on public.store_products for select to anon, authenticated using (status = 'live');`
- `drop policy if exists seller_products_public_read on public.seller_products;`
- `create policy seller_products_public_read on public.seller_products for select to anon, authenticated using (status = 'live');`
- `drop policy if exists seller_reviews_public_read on public.seller_reviews;`
- `create policy seller_reviews_public_read on public.seller_reviews for select to anon, authenticated using (verified = true);`

### alter table (8)
- `alter table public.profiles drop constraint profiles_account_status_check;`
- `alter table public.consent_records drop constraint consent_records_agreement_time_check;`
- `alter table public.crm_contact_permissions drop constraint crm_contact_permissions_channel_check;`
- `alter table public.crm_contact_permissions drop constraint crm_contact_permissions_status_check;`
- `alter table public.sales_activities drop constraint sales_activities_source_check;`
- `alter table public.activity_reminders drop constraint activity_reminders_offset_check;`
- `alter table if exists public.news_articles add column if not exists article_version integer not null default 1 check (article_version > 0);`
- `alter table if exists public.news_articles add column if not exists disclosure_type text check (disclosure_type in ('EDITORIAL','SPONSORED','PRESS_RELEASE','PAR`

### other (19)
- `drop function public.complete_signup(text);`
- `do $policy$ begin if not exists ( select 1 from pg_catalog.pg_policy where polrelid = 'public.legal_documents'::regclass and polname = 'lega`
- `alter policy legal_documents_read_published on public.legal_documents to authenticated using (status = 'published' and effective_date <= now`
- `alter policy profiles_select_own on public.profiles to authenticated using ((select auth.uid()) = id);`
- `alter policy profiles_update_own on public.profiles to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);`
- `alter function public.has_admin_permission(text) owner to postgres;`
- `alter function public.get_current_admin_context() owner to postgres;`
- `alter function private.write_admin_audit_event(uuid, text, text, text, text, uuid, jsonb, text, text, uuid) owner to postgres;`
- `alter function private.protect_last_super_admin() owner to postgres;`
- `alter function public.bootstrap_super_admin(uuid, text) owner to postgres;`
- `alter function public.has_center_permission(uuid, text) owner to postgres;`
- `alter function private.write_center_audit_event(uuid, text, text, uuid, uuid, jsonb) owner to postgres;`
- `alter function public.get_current_center_context(uuid) owner to postgres;`
- `alter function public.get_accessible_centers() owner to postgres;`
- `alter function public.assign_center_membership(uuid, uuid, text, text, text[]) owner to postgres;`
- `alter function public.set_center_membership_status(uuid, text, text) owner to postgres;`
- `alter function private.protect_last_center_manager() owner to postgres;`
- `alter function private.require_manager_before_center_activation() owner to postgres;`
- `alter function public.get_current_admin_context() owner to postgres;`

### seed (management schema) (2)
- `storage.buckets`
- `storage.buckets`

### schema (1)
- `create schema if not exists private;`

### seed (VALUES 테이블 조인 — 수동 이관) (2)
- `insert into role_permissions (role_id, permission_code) select role_row.id, mapping.permission_code from public.roles as role_row join ( values ('super_admin', `
- `insert into role_permissions (role_id, permission_code) select role_row.id, mapping.permission_code from public.roles as role_row join ( values ('super_admin', `

### CHECK 제약 — SQLite가 평가할 수 없어 제거 (70)
정규식(`~`), `char_length`, `jsonb_typeof`, `pg_column_size` 등은 SQLite에 없다.
애플리케이션 검증으로 대체해야 한다.

- `profiles: CONSTRAINT profiles_display_name_check check ( display_name is null or char_length(btrim(display_name)) between 1 and 80 )`
- `profiles: CONSTRAINT profiles_username_check check ( username is null or ( username = lower(username) and char_length(username) between 3 and 30 and username ~ '^[a-z0-9][a-z0-9_-]*[a-z0-9]$' ) )`
- `profiles: CONSTRAINT profiles_avatar_path_check check (avatar_path is null or char_length(avatar_path) between 1 and 1024)`
- `profiles: CONSTRAINT profiles_bio_check check (bio is null or char_length(bio) <= 1000)`
- `roles: CONSTRAINT roles_code_check check ( char_length(code) between 2 and 50 and code ~ '^[a-z][a-z0-9_]*$' )`
- `roles: CONSTRAINT roles_name_check check (char_length(btrim(name)) between 1 and 80)`
- `roles: CONSTRAINT roles_description_check check (description is null or char_length(description) <= 500)`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint profiles_account_status_check check ( account_status in ( 'consent_pending', 'active', 'suspended', 'withdrawal_pending', 'withdrawn' ) );`
- `legal_documents: CONSTRAINT legal_documents_version_check check (char_length(btrim(version)) between 1 and 80)`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint consent_records_agreement_time_check check ( (agreed and agreed_at is not null) or (not agreed and agreed_at is null) );`
- `referral_levels: CONSTRAINT referral_levels_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,49}$')`
- `referral_profiles: CONSTRAINT referral_profiles_code_check check (referral_code ~ '^BIZ-[A-Z0-9]{8}$')`
- `referrals: CONSTRAINT referrals_source_check check (source is null or char_length(source) between 1 and 80)`
- `referrals: CONSTRAINT referrals_campaign_check check (campaign is null or char_length(campaign) between 1 and 120)`
- `referral_event_types: CONSTRAINT referral_event_types_code_check check (code ~ '^[A-Z][A-Z0-9_]{2,79}$')`
- `referral_events: CONSTRAINT referral_events_idempotency_check check (char_length(idempotency_key) between 8 and 200)`
- `credit_transactions: CONSTRAINT credit_transactions_idempotency_check check (char_length(idempotency_key) between 8 and 200)`
- `sales_event_types: CONSTRAINT sales_event_types_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,79}$')`
- `sales_pipeline_stages: CONSTRAINT sales_pipeline_stage_code_check check (code ~ '^[A-Z][A-Z0-9_]{1,49}$')`
- `crm_customers: CONSTRAINT crm_customers_name_check check (char_length(btrim(display_name)) between 1 and 120)`
- `crm_customers: CONSTRAINT crm_customers_email_check check (email is null or char_length(email) between 3 and 320)`
- `crm_customers: CONSTRAINT crm_customers_phone_check check (phone is null or char_length(phone) between 3 and 40)`
- `sales_activities: CONSTRAINT sales_activities_title_check check (char_length(btrim(title)) between 1 and 200)`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint crm_contact_permissions_channel_check check (channel in ('call','email','sms','in_app','web_push','pwa_push','other'));`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint crm_contact_permissions_status_check check (permission_status in ('unknown','allowed','denied','withdrawn','blocked'));`
- `customer_groups: CONSTRAINT customer_groups_name_check check (char_length(btrim(name)) between 1 and 100)`
- `communication_templates: CONSTRAINT communication_templates_name_check check (char_length(btrim(name)) between 1 and 120)`
- `communication_templates: CONSTRAINT communication_templates_body_check check (char_length(btrim(body)) between 1 and 10000)`
- `communication_campaigns: CONSTRAINT communication_campaigns_name_check check (char_length(btrim(name)) between 1 and 160)`
- `communication_campaigns: CONSTRAINT communication_campaigns_body_check check (char_length(btrim(body)) between 1 and 10000)`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint communication_campaigns_schedule_check check (status <> 'scheduled' or scheduled_at is not null);`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint sales_activities_source_check check (source in ('manual','crm','calendar','external_calendar','system','ai_suggestion','referral','credit','project',`
- `ALTER TABLE ADD CONSTRAINT(무시): constraint activity_reminders_offset_check check (offset_minutes between 0 and 40320);`
- `member_activity_events: CONSTRAINT member_activity_dedupe_key_check check (char_length(dedupe_key) between 1 and 160)`
- `account_recovery_contacts: CONSTRAINT account_recovery_contacts_value_check check ( contact_value = contact_value_normalized and contact_value_normalized = lower(btrim(contact_value_normalized)) and char_length(contact_value_no`
- `data_sources: CONSTRAINT data_sources_text_check check ( char_length(btrim(name)) between 1 and 200 and char_length(btrim(provider)) between 1 and 200 and adapter_key ~ '^[a-z][a-z0-9_]{2,79}$' and char_length(btri`
- `data_raw_records: CONSTRAINT data_raw_records_content_hash_check check (content_hash ~ '^[a-f0-9]{64}$')`
- `data_records: CONSTRAINT data_records_secondary_categories_check check ( secondary_categories <@ array['company','product','service','professional','public','market','ai_it','marketing']::text[] )`
- `permissions: check (code ~ '^[a-z][a-z0-9_.]*$')`
- `admin_audit_logs.action: action ~ '^[a-z][a-z0-9_.-]{1,127}$'`
- `admin_audit_logs.resource_type: resource_type ~ '^[a-z][a-z0-9_.-]{1,63}$'`
- `admin_audit_logs.metadata: jsonb_typeof(metadata) = 'object'`
- `admin_audit_logs.metadata: octet_length(metadata::text) <= 16384`
- `centers: CONSTRAINT centers_code_check check ( char_length(code) between 3 and 40 and code = lower(code) and code ~ '^[a-z0-9][a-z0-9_-]*[a-z0-9]$' )`
- `centers: CONSTRAINT centers_name_check check (char_length(btrim(name)) between 2 and 120)`
- `centers: CONSTRAINT centers_slug_check check ( char_length(slug) between 3 and 80 and slug = lower(slug) and slug ~ '^[a-z0-9][a-z0-9-]*[a-z0-9]$' )`
- `centers: CONSTRAINT centers_region_check check (region is null or char_length(btrim(region)) between 2 and 80)`
- `centers: CONSTRAINT centers_metadata_check check ( jsonb_typeof(metadata) = 'object' and octet_length(metadata::text) <= 16384 and not (metadata ?| array[ 'password', 'password_hash', 'access_token', 'refresh_`
- `reporters.display_name: char_length(btrim(display_name)) between 1 and 120`
- `news_articles.slug: slug ~ '^[a-z0-9][a-z0-9-]{1,159}$'`
- `news_articles.headline: char_length(btrim(headline)) between 1 and 240`
- `news_articles.summary: char_length(summary) <= 2000`
- `article_sources: check (source_url is null or source_url ~ '^https://')`
- `sponsor_slot_settings: CONSTRAINT sponsor_slot_settings_slot_id_format check (slot_id ~ '^[a-z0-9][a-z0-9-]{1,40}$')`
- `sponsor_bids.business_name: char_length(business_name) between 2 and 60`
- `sponsor_bids.manager_name: char_length(manager_name) between 2 and 30`
- `sponsor_bids.phone: char_length(phone) between 9 and 20`
- `sponsor_bids.email: char_length(email) between 5 and 120 and position('@' in email) > 1`
- `sponsor_bids.landing_url: landing_url ~ '^https?://'`
- `sponsor_bids.industry: char_length(industry) between 2 and 40`
- `sponsor_bids.terms_version: char_length(terms_version) between 4 and 60`
- `sponsor_bids: CONSTRAINT sponsor_bids_month_is_first_day check (target_month = date_trunc('month', target_month)::date)`
- `sponsor_awards.note: char_length(note) <= 300`
- `sponsor_awards: CONSTRAINT sponsor_awards_month_is_first_day check (target_month = date_trunc('month', target_month)::date)`
- `sponsor_notifications.recipient: char_length(recipient) between 5 and 120`
- `sponsor_notifications.subject: char_length(subject) between 1 and 200`
- `sponsor_notifications.body: char_length(body) between 1 and 4000`
- `sponsor_notifications: CONSTRAINT sponsor_notifications_month_is_first_day check (target_month = date_trunc('month', target_month)::date)`
- `store_orders: CONSTRAINT store_orders_items_is_array check (jsonb_typeof(items) = 'array')`
- `seller_products: CONSTRAINT seller_products_detail_images_is_array check (jsonb_typeof(detail_images) = 'array')`

## 스키마 이름 매핑
SQLite에는 스키마가 없으므로 접두사로 평탄화했다.
- 없음(public만 사용)
