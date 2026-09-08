import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const sql = fs.readFileSync(new URL("../supabase/proposals/20260903090000_create_instructor_opportunity_foundation.sql", import.meta.url), "utf8");
const gate = fs.readFileSync(new URL("../docs/project-reference/INSTRUCTOR_OPPORTUNITY_DATABASE_GATE.md", import.meta.url), "utf8");

test("keeps Academy and opportunity instructor identity unified", () => {
  assert.match(sql, /instructor_profiles[\s\S]*user_id uuid not null unique references public\.profiles/i);
  assert.match(gate, /one `user_id`/i);
});

test("does not bootstrap a global education-manager authority", () => {
  assert.doesNotMatch(sql, /create\s+(?:table\s+public\.)?(?:roles|permissions|user_roles)/i);
  assert.doesNotMatch(sql, /education_manager/i);
  assert.match(gate, /No global `education_manager` role/i);
});

test("preserves application source-of-truth, snapshot and delivery separation", () => {
  assert.match(sql, /profile_snapshot jsonb not null/i);
  assert.match(sql, /application_email_deliveries[\s\S]*application_id uuid not null unique/i);
  assert.match(sql, /unique\(opportunity_id, instructor_user_id\)/i);
  assert.match(gate, /source of truth/i);
});

test("fails closed for privacy and direct mutations", () => {
  assert.match(sql, /enable row level security/g);
  assert.match(sql, /revoke all on public\.instructor_profiles/i);
  assert.doesNotMatch(sql, /grant\s+(?:insert|update|delete|all)\s+on\s+public\.instructor/i);
  assert.match(sql, /manager_email[\s\S]*?revoke all/i);
  assert.doesNotMatch(sql, /grant select \([^)]*manager_email/i);
  assert.match(sql, /visibility in \('PUBLIC','APPLICATION_ONLY','PRIVATE'\)/i);
});

test("documents unapproved delivery, storage, calendar and payment boundaries", () => {
  for (const boundary of ["email sender/domain", "private storage", "calendar events", "Payments, fees, settlements"]) assert.match(gate, new RegExp(boundary, "i"));
});
