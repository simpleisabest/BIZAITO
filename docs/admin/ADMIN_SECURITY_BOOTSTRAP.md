# ADMIN-00 Security and Bootstrap Runbook

> DRAFT — SECURITY REVIEW REQUIRED — NOT FOR PRODUCTION EXECUTION

ADMIN-00 creates authorization primitives only. It does not create a production
administrator, apply a migration, or authorize a client-side bootstrap flow.

## Authorization boundary

- Roles are data records; permissions are independently mapped through
  `role_permissions`. Future `center_manager` and `center_staff` roles can reuse
  this model without adding a center domain in ADMIN-00.
- A role name supplied by a browser is never trusted. Server code resolves the
  authenticated user and asks `get_current_admin_context()` for active database
  assignments and permissions.
- Only an `active` profile can receive an administrator context. Suspended,
  consent-pending, withdrawal-pending, withdrawn, missing, and unauthenticated
  profiles fail closed.
- `service_role` is not used by the runtime authorization helper and must never
  be present in a client bundle or `NEXT_PUBLIC_` variable.

## Production bootstrap approval gate

Do not run these steps until an encrypted backup, key separation, Remote ACL
inspection, recovery test, read-only preflight, and migration drift check have
all passed.

1. Obtain recorded approval from two authorized operators and create a ticket
   identifier containing no personal data or secret.
2. Select an already verified, active user by immutable UUID. Do not select by
   email and do not embed an email address in SQL or application code.
3. Apply the reviewed migration through the separately approved deployment
   workflow.
4. From a secured server/operator environment only, invoke
   `bootstrap_super_admin(target_user_id, approval_reference)` with service-role
   credentials. Never expose this call or credential to a browser.
5. Verify exactly one active `super_admin` assignment and its immutable
   `admin.super_admin.bootstrap` audit event. Stop on any mismatch.
6. Provision a second independently controlled super administrator through a
   future reviewed role-management RPC. The bootstrap function closes after the
   first active assignment and is not a general role-assignment mechanism.

Existing `admin` assignments are never promoted automatically. The database
trigger prevents deletion or revocation of the last active super administrator.
Account-state changes and auth-user deletion must also be protected by the
future ADMIN-01 role-management workflow before production enablement.

## Break-glass

- Keep break-glass credentials outside the repository in an approved secrets
  manager, protected by hardware-backed MFA and split operator custody.
- Exercise the recovery process in a non-production environment and record the
  result. Never store tokens, passwords, private keys, raw IP addresses, or
  session data in audit metadata.
- During an incident, use a time-bounded approval, record the ticket reference,
  perform the minimum action, rotate credentials, and review the audit trail.
- The compensating rollback proposal only revokes callable capabilities. It
  deliberately preserves audit evidence, assignments, mappings, and the
  last-super-admin safety trigger for investigation and controlled recovery.

## Audit event contract

Application roles cannot directly insert, update, or delete audit rows. Future
admin mutation RPCs must call the private audit writer in the same transaction.
Metadata is capped, must be an object, and rejects common sensitive top-level
keys. Callers must recursively redact nested values and hash any network address
before storage. User-agent collection should be truncated and limited to cases
with an operational security purpose.

