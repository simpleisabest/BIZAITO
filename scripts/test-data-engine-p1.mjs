import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const migration=readFileSync(new URL("../supabase/migrations/20260901140000_create_data_engine_p1_foundation.sql",import.meta.url),"utf8");
const rollback=readFileSync(new URL("../supabase/proposals/20260901140000_create_data_engine_p1_foundation.rollback.sql",import.meta.url),"utf8");
const hardening=readFileSync(new URL("../supabase/migrations/20260901143000_harden_data_engine_sensitive_values.sql",import.meta.url),"utf8");
const consentClosure=readFileSync(new URL("../supabase/migrations/20260901144500_close_data_engine_consent_boundary.sql",import.meta.url),"utf8");
const runtimeFix=readFileSync(new URL("../supabase/migrations/20260901150000_fix_data_sensitive_trigger_table_boundary.sql",import.meta.url),"utf8");

test("migration is pinned to Clean TEST and has no backfill",()=>{
  assert.match(migration,/target-project-ref: gzmaxvukpgxkarenrdjy/);
  assert.doesNotMatch(migration,/insert into public\.data_events\s*select/i);
});
test("dictionary is canonical and browser ingestion is constrained",()=>{
  assert.match(migration,/event_name ~ '\^\[a-z\]\[a-z0-9_\]/);
  assert.match(migration,/EVENT_NOT_ALLOWED/);
  assert.match(migration,/SERVER_AUTHORITY_REQUIRED/);
  assert.match(migration,/CONSENT_NOT_WIRED/);
  assert.match(migration,/METADATA_KEY_NOT_ALLOWED/);
  assert.match(migration,/PAYLOAD_TOO_LARGE/);
  assert.match(migration,/SENSITIVE_METADATA_KEY/);
});
test("raw DATA is RPC-only, append-only, and idempotent",()=>{
  assert.match(migration,/revoke all on public\.data_event_definitions,public\.data_analytics_sessions,public\.data_events/);
  assert.match(migration,/APPEND_ONLY_DATA/);
  assert.match(migration,/event_id uuid not null unique/);
  assert.match(migration,/on conflict\(event_id\) do nothing/);
});
test("identity linkage is disabled and financial authority is excluded",()=>{
  assert.match(migration,/data_identity_links_disabled_check check \(false\)/);
  assert.match(migration,/Never an Auth, financial, permission, order, or revenue source of truth/);
});
test("multi-lead change includes index, deterministic lookup, and guarded rollback",()=>{
  assert.match(migration,/drop constraint if exists crm_leads_customer_id_key/);
  assert.match(migration,/crm_leads_user_customer_updated_idx/);
  assert.ok((migration.match(/order by updated_at desc,id limit 1/g)??[]).length>=2);
  assert.match(rollback,/ROLLBACK_BLOCKED_CUSTOMER_HAS_MULTIPLE_LEADS/);
  assert.match(rollback,/ROLLBACK_BLOCKED_DATA_EXPORT_OR_RETENTION_DECISION_REQUIRED/);
});
test("sensitive values are rejected at the event and attribution table boundaries",()=>{
  assert.match(hardening,/data_events_sensitive_value_guard/);
  assert.match(hardening,/data_attribution_sensitive_value_guard/);
  assert.match(hardening,/SENSITIVE_VALUE_DETECTED/);
  assert.match(hardening,/Bearer/);
  assert.match(hardening,/auth-token/);
  assert.match(hardening,/0\?1\[016789\]/);
});
test("unwired attribution and helper execution remain fail closed",()=>{
  assert.match(consentClosure,/ATTRIBUTION_CONSENT_NOT_WIRED/);
  assert.match(consentClosure,/data_attribution_consent_guard/);
  assert.match(consentClosure,/\(Authorization\|Cookie\)/);
  assert.match(consentClosure,/refresh\[_ -\]\?token/);
  assert.match(consentClosure,/from public,anon,authenticated/);
});
test("sensitive trigger explicitly branches by PostgreSQL trigger table",()=>{
  assert.match(runtimeFix,/if TG_TABLE_NAME = 'data_events' then/);
  assert.match(runtimeFix,/elsif TG_TABLE_NAME = 'data_attribution_touchpoints' then/);
  assert.match(runtimeFix,/UNEXPECTED_SENSITIVE_VALUE_TRIGGER_TABLE/);
  assert.doesNotMatch(runtimeFix,/when tg_table_name=/);
});
