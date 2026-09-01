# CRM actor mutation P1 gate

Status: `APPLIED — Clean TEST only` via `20260901160000_add_crm_actor_lead_mutations.sql`.

Production is excluded and untouched.

## Current applied boundary

`create_crm_customer` creates a Customer, one initial Lead, and contact-permission rows. `crm_leads` is owned by `user_id`, readable only by its owner, and permits Customer 1 → Lead N. The applied actor-facing RPCs are `create_crm_lead(customer_id_value uuid)` and `update_crm_lead_status(lead_id_value uuid, qualification_status_value text)`; direct authenticated table writes remain denied.

## Applied mutation boundary

Add only two `SECURITY DEFINER`, `search_path=''` RPCs:

- `create_crm_lead(customer_id_value uuid)`: derives the actor from `auth.uid()`, verifies that actor owns the Customer, derives `user_id` server-side, and creates an additional `new` Lead.
- `update_crm_lead_status(lead_id_value uuid, qualification_status_value text)`: verifies actor ownership, accepts only the existing constrained status vocabulary, and changes no ownership, Customer, timestamp, or system fields.

No table, column, RLS policy, Auth, NEWS, analytics, or data migration beyond the exact applied RPC migration was added. Direct `crm_leads` INSERT/UPDATE remains denied. Existing `sales_activities` stays the Follow-up and timeline source of truth.

## Retry note

The applied Lead schema has no idempotency key or business-subject field. A safe duplicate-submission contract cannot be inferred without widening the schema. The proposed additional-Lead RPC therefore does not claim retry deduplication; a future, explicitly approved idempotency design is required before guaranteeing it.

## Remote E2E evidence

Synthetic Clean TEST actors only: owner created a Customer + Leads 2/3, changed own Lead status, and created/read a Follow-up; a second actor was denied when using the exact Customer/Lead IDs. Invalid status was rejected, cross-scope write state was unchanged, IDOR reads were invisible, and direct table INSERT/UPDATE remained denied. Cleanup used exact UUIDs in dependency order; final server-side residue counts for Auth, Profile, Customer, Lead, and Activity were zero.
