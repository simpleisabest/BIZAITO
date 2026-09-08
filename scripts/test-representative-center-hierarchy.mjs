import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (path) => fs.readFileSync(path, "utf8");
const base = read("supabase/migrations/20260829180000_create_center_tenant_foundation.sql");
const proposal = read("supabase/proposals/20260902143000_add_representative_center_hierarchy.sql");
const rollback = read("supabase/proposals/20260902143000_add_representative_center_hierarchy.rollback.sql");
const security = read("supabase/proposals/20260902143000_add_representative_center_hierarchy.security.md");
const preview = read("src/components/center/representative-center-preview.tsx");

test("inventory reuses existing code and operational center type", () => {
  assert.match(base, /code text not null unique/);
  assert.match(base, /center_type in \('physical', 'digital', 'partner'\)/);
  assert.match(base, /get_current_center_context/);
  assert.match(base, /get_accessible_centers/);
  assert.match(base, /assign_center_membership/);
  assert.match(base, /set_center_membership_status/);
  assert.match(base, /protect_last_center_manager_assignment/);
  assert.doesNotMatch(base, /parent_center_id|representative_center_manager/);
});

test("proposal adds a minimal one-level hierarchy without using code as permission", () => {
  assert.match(proposal, /hierarchy_type text not null default 'center'/);
  assert.match(proposal, /parent_center_id uuid references public\.centers/);
  assert.match(proposal, /DIRECT_REPRESENTATIVE_PARENT_REQUIRED/);
  assert.match(proposal, /center\.read_children_summary/);
  assert.match(proposal, /get_authorized_child_center_summaries/);
  assert.match(proposal, /Human-readable identity only\. Never grants permission/);
  assert.doesNotMatch(proposal, /where\s+code\s*=\s*'biz-hq-001'|code\s+like\s+'biz-hq%'/i);
});

test("representative permission exposes summaries, not child resource rows", () => {
  assert.match(proposal, /returns table \(center_id uuid, center_code text, center_name text, center_type text, center_status text, region text\)/);
  assert.doesNotMatch(proposal, /crm_customers|settlement|market_transaction|center_members\s+child/i);
  assert.match(security, /does not expose child customers, members, sales, revenue, settlement or configuration/i);
  assert.match(security, /Representative A cannot read Representative B children/);
});

test("rollback refuses destructive hierarchy removal when data exists", () => {
  assert.match(rollback, /REPRESENTATIVE_CENTER_DATA_EXISTS_COMPENSATING_MIGRATION_REQUIRED/);
  assert.match(rollback, /REPRESENTATIVE_MANAGER_MEMBERSHIP_EXISTS_COMPENSATING_MIGRATION_REQUIRED/);
});

test("frontend remains synthetic, mobile-first, and action-free", () => {
  assert.match(preview, /SYNTHETIC LOCAL PREVIEW · NO CENTER AUTHORITY/);
  for (const section of ["Summary", "Alerts", "Centers", "Actions"]) assert.match(preview, new RegExp(section));
  assert.match(preview, /Remote Schema · NOT APPLIED/);
  assert.doesNotMatch(preview, /fetch\(|supabase|onClick|assign_center_membership/i);
});
