# CENTER-00 Tenant Security Model

> SECURITY REVIEW REQUIRED — LOCAL MIGRATION ONLY — NOT APPLIED TO REMOTE

## Tenant definition

A `center` is the root tenant boundary for BIZAITO center operations. Physical,
Digital, and Partner centers share one application and codebase. Data access is
partitioned by immutable center UUID, never by a client-provided role, slug, or
hidden form field.

Center type and lifecycle values use constrained lowercase text to match the
repository's migration convention and allow a reviewed future migration to add
new values without replacing a PostgreSQL enum.

## Roles and authorization matrix

| Actor | Center scope | Baseline access |
| --- | --- | --- |
| `super_admin` | Global; every center | All `center.*` permissions |
| `center_manager` | Active memberships only | Read, update, staff management, audit |
| `center_staff` | Active memberships only | Read; extra scoped permissions require an explicit membership grant |
| Ordinary member | None | No center administration access |

Existing `admin` users are not promoted and receive no center permission by
default. Center memberships do not grant HQ permissions. They unlock only
`admin.access`; every center operation must use the dedicated center context.

## Context derivation

The requested UUID from a URL or form is a locator only. The server obtains the
authenticated user, then the database verifies active profile status, global
role or active membership, active center status, and effective center-scoped
permission. The returned row must match both the authenticated user and the
requested UUID before TypeScript accepts it.

`get_current_center_context()` resolves one requested center.
`get_accessible_centers()` lists only database-authorized centers.
`has_center_permission()` is the RLS predicate and never trusts a caller's role.

Suspended, withdrawal-pending, withdrawn, missing, unauthenticated, inactive
membership, and non-global access to non-active centers fail closed.

## RLS and cross-center isolation

`centers`, `center_memberships`, and `center_membership_permissions` have RLS.
Authenticated users receive SELECT only. No application role receives direct
INSERT, UPDATE, or DELETE. Membership self-insert, role changes, center changes,
`assigned_by` forgery, and status reactivation therefore have no direct path.
Center metadata is excluded from the authenticated column grant; future reads
must use a reviewed non-PII projection.

Center-role baseline permissions live in `center_role_permissions`, not the
global `role_permissions` mapping. This prevents an accidental global
`user_roles.center_manager` assignment from turning scoped permissions into
scope-less administrator capabilities.

Global access is permission-based and currently seeded only for
`super_admin`. Center access requires the exact active membership UUID pair.
Knowing another center UUID or slug does not authorize its row.

## Membership lifecycle and manager safety

A user may have memberships in multiple centers. Membership status is Active,
Suspended, or Ended. The database prevents removal, suspension, role change, or
center transfer of the final active manager while the center remains Active.
It also prevents a center from becoming Active without an active manager.

Break-glass recovery must be performed by an approved SUPER_ADMIN workflow.
Close or suspend the center before an exceptional final-manager removal, record
the reason, and preserve audit evidence.

## Privileged assignment and audit

`assign_center_membership()` and `set_center_membership_status()` are the only
authenticated membership mutation paths. Both derive the actor from
`auth.uid()`, require an Active profile, validate the exact center permission,
use a fixed search path, and write audit evidence in the same transaction.
Direct authenticated table mutation remains unavailable.

Manager assignment requires `center.assign_manager`; staff assignment and
status changes require the exact center's `center.manage_staff`. A caller cannot
grant a permission they do not hold, and staff grants are currently restricted
to the reviewed `center.audit` capability. Assignment/removal also requires a
bounded `approval_reference`. This reference is an audit correlation value, not
cryptographic proof of approval; CENTER-01 must bind it to an approved workflow
record before production use.

Audit action names are:

- `center.created`, `center.updated`, `center.suspended`
- `center.manager_assigned`, `center.manager_removed`
- `center.staff_assigned`, `center.staff_removed`
- `center.membership_suspended`

The private center audit contract delegates to the append-only ADMIN-00 writer.
It rejects unknown action names and is not executable by PUBLIC, anon, or
authenticated. Metadata must not contain credentials, tokens, raw private keys,
or unnecessary personal information.

## Future workflows

Growth or performance scores can nominate a manager candidate but must never
assign a privileged role automatically. Training, verification, HQ approval,
center creation, and manager assignment remain explicit audited steps.

Future Center AI Agents must receive a server-issued execution context containing
actor, permission, center UUID, task, and audit correlation. Agents do not gain
cross-tenant access and cannot accept a browser-supplied tenant as authority.

Growth League and ranking features should aggregate by center UUID and expose
only approved aggregate outputs. Raw customer records from another tenant must
never be disclosed to center managers.
