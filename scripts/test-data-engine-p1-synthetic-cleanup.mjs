import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const migration=readFileSync("supabase/migrations/20260901154500_cleanup_p1_synthetic_event.sql","utf8");
const rollback=readFileSync("supabase/proposals/20260901154500_cleanup_p1_synthetic_event.rollback.sql","utf8");

const approvedId="4e5cd8de-7ae3-413c-9eb1-bfa287623335";
assert.match(migration,new RegExp(`approved_id constant uuid := '${approvedId}'`));
assert.match(migration,/matching_rows <> 1/);
assert.match(migration,/P1_SYNTHETIC_EVENT_PRECONDITION_FAILED/);
assert.match(migration,/event_name = 'signup_started'/);
assert.match(migration,/route_path = '\/__test__\/data-engine-p1'/);
assert.match(migration,/event_row\.user_id is null/);
assert.match(migration,/event_row\.entity_type is null/);
assert.match(migration,/not exists \(/);
assert.match(migration,/current_setting\('app\.data_engine_p1_maintenance_id', true\)/);
assert.match(migration,/and old\.id = '4e5cd8de-7ae3-413c-9eb1-bfa287623335'::uuid/);
assert.match(migration,/delete from public\.data_events where id = approved_id/);
assert.match(migration,/deleted_rows <> 1/);
assert.match(migration,/raise exception 'APPEND_ONLY_DATA';[\s\S]*\$append_only\$/);
assert.doesNotMatch(migration,/create policy/i);
assert.doesNotMatch(migration,/grant\s+(delete|all).*data_events/i);
assert.doesNotMatch(migration,/create function public\.[^(]+\([^)]*(event_id|id)/i);
assert.doesNotMatch(rollback,/insert into public\.data_events/i);
assert.match(rollback,/raise exception 'APPEND_ONLY_DATA'/);

console.log(JSON.stringify({targetGuard:"PASS",exactPk:"PASS",preconditions:"PASS",temporaryBypass:"PASS",restore:"PASS",noGeneralAccess:"PASS",rollbackNoReinsert:"PASS"}));
