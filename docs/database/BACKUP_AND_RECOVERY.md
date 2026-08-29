# BIZAITO Automated Backup & Recovery

## Mandatory sequence

`CURRENT STATE READ -> READ-ONLY PREFLIGHT -> AUTOMATIC BACKUP -> CHECKSUM VERIFY -> HUMAN APPROVAL -> DB CHANGE -> POST-CHANGE VALIDATION -> ARCHIVE`

Never run `db push`, `migration up`, `migration repair`, `db reset`, permission SQL, or rollback SQL outside an approved workflow. `db:safe-apply` blocks unless project identity, Docker, a fresh verified backup, an exact approval token, and a single pending target all pass.

## Commands

```powershell
pnpm db:preflight
pnpm db:backup -- -Tier manual -Reason "before investigation"
pnpm db:backup -- -Tier pre-apply -Reason "permission cleanup" -TargetMigration "20260829122324_cleanup_profile_and_legal_document_permissions.sql"
pnpm db:verify-backup
pnpm db:backup-status
pnpm db:retention
pnpm db:end-of-day-backup
```

`db:end-of-day-backup` creates the final daily snapshot with reason `end-of-day`. It includes public and storage schema dumps, remote migration history, Git branch/commit/dirty state, a manifest, and SHA-256 evidence. It performs a second manifest-driven checksum verification and exits with failure unless the final status is `VERIFIED`.

`db:safe-apply` mutates the linked database and requires explicit approval. Token format: `APPLY:<full migration filename>:<project ref>`. Current reconciliation must be resolved before its single-pending gate can pass.

## Backup and security

Each set contains schema-only `public` and `storage` dumps, migration history, SHA-256 checksums, and a JSON manifest. Manifests record timestamp, project, environment, CLI version, Git branch/commit/dirty state, reason, target, sizes, hashes, and verification state. They never record passwords, URLs with credentials, tokens, or service-role keys.

The official primary backup root is `C:\BIZAITO_BACKUP`. Database dumps must not be stored in the project working tree. Public schema, storage schema, migration history, manifests, checksum files, and logs are separated beneath that root. Data backup is disabled and separated under `C:\BIZAITO_BACKUP\database\data`.

## Verification

Confirm project/environment, recompute every hash and size, recognize PostgreSQL dump headers, check required objects, and keep manifest with its files. Never restore if any check fails.

## Recovery cases

- **Schema migration failure:** verify transaction rollback with a new dump/history query. If committed, compare pre/post dumps and prepare a reviewed compensating migration.
- **Permission/RLS/policy error:** compare ACL, RLS flags, roles, commands, `USING`, and `WITH CHECK`; test self/other row and protected columns.
- **Function/RPC error:** verify exact signature, owner, `SECURITY DEFINER`, fixed `search_path`, and EXECUTE ACL.
- **Wrong migration/history mismatch:** stop push/up/repair, capture schema/history, classify actual state, and repair history only after equivalence plus approval.

Rollback proposals live under `supabase/proposals/*.rollback.sql`. They are prepared and reviewed but never executed automatically or exposed as a package command.

## Restore pre-check

Confirm incident scope/project, stop concurrent changes, verify backup, capture current state, review data loss/locks/Auth impact, and obtain production approval.

## Restore post-check

Re-dump schema/history; compare ACL/RLS/policies/functions/triggers/constraints; verify signup, login, required and optional Consent, MY self-read/update, avatar, protected-field denial, and account deletion; archive credential-free evidence.

## Scheduling and retention

`scheduled-backup.ps1` creates daily sets, weekly sets on Sunday, and monthly sets on day one. The Task Scheduler installer is prepared but is never run automatically. Defaults: daily 7, weekly 4, monthly 12; pre-apply/manual are never auto-deleted. Expired scheduled sets are deleted only after manifest/checksum verification; corrupt sets are retained.
