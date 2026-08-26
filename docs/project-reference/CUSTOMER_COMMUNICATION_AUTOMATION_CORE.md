# Customer Communication & Greeting Automation Core

## Communication architecture

Communication Core is layered over CRM and Unified Activity. `communication_campaigns` owns intent and schedule, `communication_recipients` owns the per-customer delivery plan and audit snapshot, and a successful Provider result creates one `sales_activities` record through the server-only delivery boundary. A recipient row is not proof that a message was sent.

Supported channel identities are IN_APP, WEB_PUSH, PWA_PUSH, EMAIL and SMS. Every channel currently has `provider_status=not_configured`; no code may turn a scheduled row into SENT without a real Provider result.

## Customer group and smart segment

- Static groups use `customer_groups` and `customer_group_members`.
- Dynamic groups store an explicit `filter_definition` and `group_type=dynamic`.
- The Dynamic Segment evaluator is NOT IMPLEMENTED. It must only evaluate fields actually held by CRM.
- `all_allowed` means active customers whose selected-channel permission is ALLOWED, not all stored contacts.

## Template and personalization

Templates are member-owned and editable data. Categories can represent morning, weekend, birthday, anniversary, seasonal, thanks, inactive and follow-up use cases without hard-coded copy. Supported variable names are recorded, but the future rendering worker must reject variables for which real source data is unavailable.

## Automation rule

`communication_automation_rules` separates trigger, trigger configuration, conditions, audience, group, channel, template, permission requirement, frequency policy, schedule and lifecycle status. Birthday, anniversary, seasonal, weekly morning, monthly, relative-event and custom-date triggers share this rule engine. There is no per-feature Cron implementation.

Customer date sources live in `crm_customer_dates`: birthday, customer joined date, first consultation, contract, purchase, vehicle delivery, project completion and custom anniversary. Seasonal dates are not hard-coded and require an external Calendar/Event Source.

## Birthday flow

Customer date → draft birthday rule → due-rule evaluator → re-evaluate current channel permission → quiet-hours/frequency/idempotency checks → Provider queue → delivery result → Unified Activity → Customer Timeline. Customer birthdays are never inferred.

## Anniversary and seasonal flow

Anniversary rules use an actual CRM date record plus an offset. Seasonal rules require a maintained Calendar/Event Source. If the content is promotional, ALLOWED advertising permission is still required; the occasion does not create consent.

## Permission flow

`crm_contact_permissions` is the authoritative member/customer/channel permission source. UNKNOWN, DENIED, WITHDRAWN and BLOCKED are excluded. Recipient creation captures status, evidence source, grant/withdrawal timestamps and capture time as an audit snapshot. The dispatch worker must re-check current opt-out immediately before sending; a historical snapshot cannot override a later withdrawal.

## Quiet hours, frequency and duplicate protection

`communication_policies` supports timezone, quiet-hour boundaries, and daily/weekly/monthly caps. Values remain unset until business/legal policy is approved. Campaign and recipient idempotency constraints prevent replay. Permission, quiet hours and caps yield explicit SKIPPED statuses rather than fake failures or successes.

## Calendar, CRM and Notification integration

- A scheduled Campaign creates a campaign-level REMINDER in `sales_activities`, visible in Sales Calendar.
- A real successful recipient delivery creates exactly one customer Activity through `record_communication_delivery`, visible in Customer 360 Timeline.
- Scheduling creates an operational member notification with eligible/excluded counts and `/my/communication` deep link.
- Replies, consultation and opportunity conversion remain separate real CRM Activities; greeting does not imply a lead conversion.

## Security

All Communication tables use RLS. Authenticated clients receive SELECT only. Member mutation occurs through SECURITY DEFINER RPCs that derive identity from `auth.uid()` and validate customer/group/template ownership. Provider delivery recording is granted only to `service_role`; Provider secrets must never enter the client bundle. Production dispatch also requires infrastructure rate limiting and queue-level replay protection.

## PWA and AI

PWA Push, Web Push subscription storage, Provider delivery and AI content generation are NOT IMPLEMENTED. AI drafts must remain suggestions until a member reviews them, and performance metrics may only store events reported by a real Provider.

## Multi-tenant future

Current ownership is user-scoped to avoid premature complexity. A later tenant/service boundary should add tenant membership, tenant-scoped RLS and tenant policy inheritance before vertical SaaS reuse.

## Compliance — LEGAL REVIEW REQUIRED

- advertising labels and unsubscribe text
- legally permitted send times and compliance override behavior
- lawful basis, evidence requirements and retention period
- processors, third-party disclosure, overseas transfer and SMS operator requirements
- opt-out ingestion SLA and transactional versus promotional classification

## Business rules required

Daily/weekly/monthly caps, quiet hours, attribution windows, retry policy, template approval, campaign approval and provider selection are BUSINESS RULE REQUIRED.

## Test matrix

- Individual, selected, static group and all-allowed audience resolution
- UNKNOWN permission exclusion and opt-out preservation
- Quiet-hours and frequency-cap exclusion
- campaign/recipient idempotency
- birthday, anniversary, seasonal and weekly rule persistence
- scheduled Campaign → Calendar Activity → member notification
- confirmed Provider result → customer Timeline Activity
- cross-member ownership denial and anonymous RLS denial
- no external Provider call and no fake SENT state
