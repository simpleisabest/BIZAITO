import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const sql = fs.readFileSync(new URL("../supabase/proposals/20260903093000_extend_global_instructor_education_marketplace.sql", import.meta.url), "utf8");
const gate = fs.readFileSync(new URL("../docs/project-reference/GLOBAL_INSTRUCTOR_EDUCATION_MARKETPLACE_GATE.md", import.meta.url), "utf8");

test("extends the existing proposal without a second instructor identity or global role", () => {
  assert.match(sql, /alter table public\.instructor_profiles/i);
  assert.doesNotMatch(sql, /create\s+(?:table\s+public\.)?(?:roles|permissions|user_roles)/i);
  assert.doesNotMatch(sql, /education_manager\s*(?:role|permission)/i);
  assert.match(gate, /single `instructor_profiles\.user_id`/i);
});

test("models global discovery without cross-currency aggregation", () => {
  for (const field of ["country_code", "timezone_name", "languages", "required_languages", "currency_code", "visibility"]) assert.match(sql, new RegExp(field, "i"));
  assert.match(gate, /must never aggregate or rank unlike currencies/i);
});

test("keeps lecture, speaking, invitation, favourite and review records private by default", () => {
  for (const table of ["instructor_lectures", "education_instructor_invitations", "education_manager_instructor_favorites", "instructor_education_reviews"]) assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`, "i"));
  assert.match(sql, /listing_kind in \('LECTURE','SPEAKING'\)/i);
  assert.match(sql, /application_id uuid not null unique/i);
  assert.doesNotMatch(sql, /grant\s+(?:insert|update|delete|all)\s+on\s+public\.(?:instructor_lectures|education_instructor_invitations)/i);
});

test("replaces the base listing policy with visibility-scoped access", () => {
  assert.match(sql, /drop policy opportunities_open_or_owner_read/i);
  assert.match(sql, /create policy opportunities_visibility_scoped_read/i);
  assert.match(sql, /visibility = 'PUBLIC'/i);
  assert.match(sql, /visibility = 'MEMBER_ONLY'[\s\S]*auth\.uid\(\).*is not null/i);
  assert.match(sql, /visibility = 'INVITE_ONLY'[\s\S]*education_instructor_invitations/i);
});

test("leaves unsafe external actions explicitly disabled", () => {
  for (const item of ["AI matching", "payments", "email notifications", "attachments", "calendar action"]) assert.match(gate, new RegExp(item, "i"));
  assert.match(sql, /No direct client mutations/i);
});
