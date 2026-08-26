# BIZAITO SALES CALENDAR / CRM / UNIFIED ACTIVITY CORE

Status: `LOCAL FOUNDATION · PRODUCTION NOT APPROVED`

## Sales Calendar Architecture

`sales_activities` is the single activity record. Calendar Month/Week/Day/Agenda views filter the same records by `start_at`; they do not copy data into a calendar-only table. Desktop uses a large BIZAITO Paper Dialog. Mobile uses the same component as a safe-area Bottom Sheet.

## CRM Architecture

- `crm_customers`: member-owned Customer 360 summary and next action.
- `crm_leads`: customer-linked lead qualification boundary.
- `sales_pipeline_stages`: global defaults plus future member-specific stages.
- `crm_contact_permissions`: channel-specific UNKNOWN/ALLOWED/DENIED/WITHDRAWN evidence state.
- `sales_activities`: Customer Timeline, Calendar and MY Activity source.

Default pipeline labels are NEW, CONTACTED, QUALIFIED, CONSULTING, PROPOSAL, NEGOTIATION, WON, LOST and RETENTION. The schema permits owner-specific stages; transition rules remain a BUSINESS RULE.

## Unified Activity Model

Event types live in `sales_event_types`, not scattered across UI code. An activity may reference a customer, lead, future project, event type, time range, status, priority, source, observed result and next action. Customer Timeline orders the same record by time. AI SALES and Analytics may read it as evidence but must not rewrite observed facts.

Supported registry foundation includes customer/lead creation, communication, consultation, follow-up, quote/proposal/contract/payment/purchase, referral/credit, project/academy, task/reminder/note and system events.

## Customer Timeline

Calendar → Customer uses `/my/customers/{id}`. Customer Detail → Schedule creates a `sales_activities` row with the same customer id. Timeline, Calendar and Dashboard therefore display one record in different views.

## Notification Flow

`activity_reminders` supports IN_APP, WEB_PUSH, PWA_PUSH, EMAIL and SMS channel identities plus fixed reminder offsets. `member_notifications` persists unread/read/archive state, activity/customer references and a safe relative deep link. No push sender, service worker or delivery worker exists yet.

## AI SALES Integration

`ai_sales_recommendations` is separate from facts. It stores a suggested action and evidence activity ids. Only explicit acceptance may create/link a real activity. The current AI SALES page is unchanged; automated scoring, invented customer behavior and automatic outreach are not implemented.

## Privacy and Security

- Every customer/activity/supporting table has RLS.
- Members can SELECT only rows whose `user_id` is `auth.uid()`.
- Client mutation policies are absent.
- SECURITY DEFINER RPCs derive user identity from the verified session and validate customer/activity ownership.
- Customer contact permissions begin UNKNOWN; contact data never implies marketing/contact permission.
- Deep links must be relative paths and may not begin `//`.
- No service secret is exposed or documented.

## Test Matrix

| Test | Result/Scope |
| --- | --- |
| Create customer and UNKNOWN permissions | Local rollback test |
| Create Customer-linked activity | Local rollback test |
| Update/complete activity with result/next action | Local rollback test |
| Customer Timeline equals activity source | Local rollback test |
| Month/Week/Day/Agenda UI | Build and component logic verified; browser interaction required |
| Guest protected routes | Local HTTP verified |
| Cross-user access | RLS policy present; second real member required |
| PWA/Web Push delivery | NOT IMPLEMENTED |
| External payment/project integration | NOT TESTED / INTEGRATION REQUIRED |

## Future PWA

No web app manifest, service worker, Push subscription table, VAPID sender or install flow exists. A later PWA Core can consume `activity_reminders` and persist delivery results into `member_notifications`; it must not claim success before actual browser delivery.

## Future Multi-Tenant

v1 remains user-owned and does not add speculative tenant complexity. Future SaaS extraction should introduce tenant/service ownership consistently across customers, pipeline stages, activities, reminders, notifications and AI recommendations with tenant-scoped RLS and uniqueness.

## LEGAL REVIEW REQUIRED

Customer data purpose, retention, deletion, channel permission evidence, reminder delivery, Push consent, employee/agent access, analytics use and AI recommendation processing.

## BUSINESS RULE REQUIRED

Pipeline transitions, score definitions, HOT threshold, missed/follow-up rules, notification frequency, recurrence execution, activity retention, AI recommendation acceptance and owner assignment.
