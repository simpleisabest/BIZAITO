# DATA ENGINE P1 — Exact File Manifest

Only the files below belong to the P1 closure commit. `package.json` is intentionally excluded because its current unstaged diff contains unrelated user feature scripts; every committed P1 test remains directly executable by path.

| Path | Why included | Diff summary |
| --- | --- | --- |
| `.gitignore` | Exclude UUID-only transient fixture manifests | Adds `/.tmp/` only |
| `config/database-backup.json` | Clean TEST guarded-backup configuration | Pins Clean TEST and protected data-backup metadata |
| `config/approved-maintenance.json` | Immutable allowlist for the one-row maintenance migration | Exact hash, target, row limit, safeguards |
| `scripts/database-safety/Bizaito.DatabaseSafety.psm1` | Guarded backup implementation | Optional protected data backup evidence |
| `scripts/database-safety/backup.ps1` | Backup entry point | Explicit `IncludeData` forwarding |
| `scripts/database-safety/safe-apply.ps1` | Guarded migration apply | Secure prompt propagation, target guard, cleanup |
| `scripts/supabase/deploy-pipeline.mjs` | Static migration audit | Manifest-bound maintenance exception; destructive detection retained |
| `scripts/test-data-engine-p1.mjs` | P1 static regression | Foundation, consent, sensitive-value, append-only checks |
| `scripts/test-data-engine-p1-clean-test.mjs` | Clean TEST remote E2E | Ingestion, idempotency, fail-closed, raw RLS checks |
| `scripts/test-data-engine-p1-synthetic-cleanup.mjs` | Maintenance static regression | Exact-PK and trigger-restoration safeguards |
| `scripts/test-data-sensitive-token-boundary.mjs` | Token boundary regression | Regex boundary matrix |
| `scripts/test-data-engine-p1-quality.mjs` | Final value-free data audit | Aggregate-only relation, validation and residue checks |
| `scripts/test-crm-e2e-runner.mjs` | CRM runner normalization | Null/empty/error response handling |
| `supabase/migrations/20260901140000_create_data_engine_p1_foundation.sql` | Applied P1 foundation | Dictionary, event store, ingestion, raw RLS, multi-Lead index |
| `supabase/migrations/20260901143000_harden_data_engine_sensitive_values.sql` | Applied hardening | Event and attribution sensitive-value guard |
| `supabase/migrations/20260901144500_close_data_engine_consent_boundary.sql` | Applied consent closure | Fail-closed attribution and identity-link boundary |
| `supabase/migrations/20260901150000_fix_data_sensitive_trigger_table_boundary.sql` | Applied runtime correction | Trigger table branching |
| `supabase/migrations/20260901153000_fix_data_sensitive_token_boundary.sql` | Applied regex correction | PostgreSQL-compatible sensitive token detection |
| `supabase/migrations/20260901154500_cleanup_p1_synthetic_event.sql` | Applied approved maintenance | Count-one exact deletion with restored append-only invariant |
| `supabase/migrations/20260901160000_add_crm_actor_lead_mutations.sql` | Applied CRM boundary | Owner-validated create/status RPCs and minimal grants |
| `supabase/proposals/20260901140000_create_data_engine_p1_foundation.rollback.sql` | P1 rollback evidence | Guarded compensating rollback |
| `supabase/proposals/20260901140000_create_data_engine_p1_foundation.security.md` | P1 security review | Foundation/RLS/RPC review record |
| `supabase/proposals/20260901143000_harden_data_engine_sensitive_values.rollback.sql` | P1 rollback evidence | Hardening rollback proposal |
| `supabase/proposals/20260901144500_close_data_engine_consent_boundary.rollback.sql` | P1 rollback evidence | Consent closure rollback proposal |
| `supabase/proposals/20260901150000_fix_data_sensitive_trigger_table_boundary.rollback.sql` | P1 rollback evidence | Trigger correction rollback proposal |
| `supabase/proposals/20260901153000_fix_data_sensitive_token_boundary.rollback.sql` | P1 rollback evidence | Regex correction rollback proposal |
| `supabase/proposals/20260901154500_cleanup_p1_synthetic_event.rollback.sql` | P1 rollback evidence | No reinsertion of deleted synthetic record |
| `supabase/proposals/20260901154500_cleanup_p1_synthetic_event.security.md` | P1 security review | Exact-row maintenance proof |
| `supabase/proposals/20260901160000_add_crm_actor_lead_mutations.sql` | P1 reviewed SQL | Applied CRM mutation definition |
| `supabase/proposals/20260901160000_add_crm_actor_lead_mutations.rollback.sql` | P1 rollback evidence | Removes only the two CRM RPCs |
| `docs/project-reference/CRM_ACTOR_MUTATION_GATE.md` | P1 CRM closure evidence | Applied boundary, E2E, and limitation record |
| `docs/project-reference/DATA_ENGINE_DATABASE_GATE.md` | P1 closure evidence | Applied history, quality audit, scope and matrix |
