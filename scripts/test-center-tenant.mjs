import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  centerContextHasPermission,
  centerContextHasRole,
  parseCenterContext,
} from "../src/lib/center/access-policy.ts";

const centerA = "11111111-1111-4111-8111-111111111111";
const centerB = "22222222-2222-4222-8222-222222222222";
const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const migrationPath = new URL("../supabase/migrations/20260829180000_create_center_tenant_foundation.sql", import.meta.url);
const rollbackPath = new URL("../supabase/proposals/20260829180000_create_center_tenant_foundation.rollback.sql", import.meta.url);

function row(overrides = {}) {
  return {
    user_id: userId,
    center_id: centerA,
    center_code: "seoul-digital",
    center_name: "Seoul Digital Center",
    center_type: "digital",
    center_status: "active",
    tenant_scope: "center",
    center_role: "center_manager",
    permission_codes: ["center.read", "center.update", "center.manage_staff"],
    ...overrides,
  };
}

test("unauthenticated, suspended, pending-deletion, and inactive membership contexts deny", () => {
  assert.equal(parseCenterContext(null, userId, centerA), null);
  assert.equal(parseCenterContext(undefined, userId, centerA), null);
  assert.equal(parseCenterContext(row({ center_status: "suspended" }), userId, centerA), null);
  assert.equal(parseCenterContext(row({ center_status: "pending" }), userId, centerA), null);
});

test("Center A manager is allowed only for Center A", () => {
  const context = parseCenterContext(row(), userId, centerA);
  assert.ok(context);
  assert.equal(centerContextHasPermission(context, "center.update"), true);
  assert.equal(centerContextHasRole(context, ["center_manager"]), true);
  assert.equal(parseCenterContext(row(), userId, centerB), null);
});

test("Center A staff uses scoped permissions and cannot cross into Center B", () => {
  const context = parseCenterContext(
    row({ center_role: "center_staff", permission_codes: ["center.read", "center.audit"] }),
    userId,
    centerA,
  );
  assert.ok(context);
  assert.equal(centerContextHasPermission(context, "center.audit"), true);
  assert.equal(centerContextHasPermission(context, "center.manage_staff"), false);
  assert.equal(parseCenterContext(row({ center_role: "center_staff" }), userId, centerB), null);
});

test("SUPER_ADMIN receives explicit global scope for each requested center", () => {
  const globalA = parseCenterContext(row({ tenant_scope: "global", center_role: "super_admin" }), userId, centerA);
  const globalB = parseCenterContext(row({ center_id: centerB, tenant_scope: "global", center_role: "super_admin" }), userId, centerB);
  assert.ok(globalA);
  assert.ok(globalB);
  assert.equal(centerContextHasRole(globalA, ["center_manager"]), true);
});

test("forged user or center identifiers fail closed", () => {
  assert.equal(parseCenterContext(row(), "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", centerA), null);
  assert.equal(parseCenterContext(row(), userId, centerB), null);
  assert.equal(parseCenterContext(row(), userId, "not-a-uuid"), null);
});

test("SQL enforces active account, membership, and center status", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /profile\.account_status = 'active'/);
  assert.match(sql, /membership\.status = 'active'/);
  assert.match(sql, /center_row\.status = 'active'/);
  assert.match(sql, /requested_center_id/);
});

test("accessible centers orders the UNION result without relying on an unavailable alias", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /order by 3, 1;/i);
  assert.doesNotMatch(sql, /order by center_name, center_id;/i);
});

test("ordinary authenticated users cannot self-assign or alter membership roles", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /revoke all on table public\.center_memberships from public, anon, authenticated/i);
  assert.doesNotMatch(sql, /grant\s+(insert|update|delete)[^;]+center_memberships[^;]+authenticated/i);
  assert.doesNotMatch(sql, /create policy[^;]+center_memberships[^;]+for\s+(insert|update|delete)/i);
  assert.match(sql, /create table public\.center_role_permissions/);
  assert.doesNotMatch(sql, /\('center_(manager|staff)', 'admin\.access'\)/);
});

test("center RPCs deny PUBLIC and anon and fix SECURITY DEFINER search paths", async () => {
  const sql = await readFile(migrationPath, "utf8");
  for (const signature of [
    "public.has_center_permission\\(uuid, text\\)",
    "public.get_current_center_context\\(uuid\\)",
    "public.get_accessible_centers\\(\\)",
    "public.assign_center_membership\\(uuid, uuid, text, text, text\\[\\]\\)",
    "public.set_center_membership_status\\(uuid, text, text\\)",
  ]) {
    assert.match(sql, new RegExp(`revoke all on function ${signature}\\s+from public, anon`, "i"));
  }
  const securityDefinerCount = (sql.match(/security definer/gi) ?? []).length;
  const fixedSearchPathCount = (sql.match(/set search_path = ''/gi) ?? []).length;
  assert.equal(fixedSearchPathCount, securityDefinerCount);
});

test("privileged membership RPCs re-derive actor, center scope, and account state", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /create or replace function public\.assign_center_membership/);
  assert.match(sql, /create or replace function public\.set_center_membership_status/);
  assert.match(sql, /actor_user_id uuid := \(select auth\.uid\(\)\)/);
  assert.match(sql, /where id = actor_user_id and account_status = 'active'/);
  assert.match(sql, /has_center_permission\(requested_center_id, 'center\.assign_manager'\)/);
  assert.match(sql, /has_center_permission\(requested_center_id, 'center\.manage_staff'\)/);
  assert.match(sql, /has_center_permission\(membership_row\.center_id, 'center\.assign_manager'\)/);
  assert.match(sql, /has_center_permission\(membership_row\.center_id, 'center\.manage_staff'\)/);
  assert.match(sql, /CENTER_SELF_STATUS_CHANGE_DENIED/);
});

test("approval references are bounded and captured in append-only audit metadata", async () => {
  const sql = await readFile(migrationPath, "utf8");
  const validationCount = (sql.match(/VALID_APPROVAL_REFERENCE_REQUIRED/g) ?? []).length;
  assert.equal(validationCount, 2);
  assert.match(sql, /approval_reference !~ '\^\[A-Za-z0-9\]/);
  assert.match(sql, /'approval_reference', approval_reference/);
});

test("audit path is private, append-only, and action constrained", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /private\.write_center_audit_event/);
  assert.match(sql, /private\.write_admin_audit_event/);
  assert.match(sql, /center\.manager_assigned/);
  assert.match(sql, /revoke all on function private\.write_center_audit_event[^;]+from public, anon, authenticated/is);
});

test("active centers cannot lose their final manager", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /protect_last_center_manager_assignment/);
  assert.match(sql, /active_manager_count <= 1/);
  assert.match(sql, /require_manager_before_center_activation/);
  assert.match(sql, /before update or delete on public\.center_memberships/);
  assert.match(sql, /new\.center_role <> 'center_manager'/);
  assert.match(sql, /new\.status <> 'active'/);
  assert.match(sql, /new\.center_id <> old\.center_id/);
  const managerLockCount = (sql.match(/bizaito\.center\.manager:/g) ?? []).length;
  assert.ok(managerLockCount >= 3);
});

test("membership mutation is audited and direct table mutation stays unavailable", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /perform private\.write_center_audit_event\(/);
  assert.match(sql, /center\.manager_assigned/);
  assert.match(sql, /center\.staff_assigned/);
  assert.match(sql, /center\.membership_suspended/);
  assert.doesNotMatch(sql, /grant\s+(insert|update|delete)[^;]+center_memberships[^;]+authenticated/i);
});

test("rollback is compensating and does not destroy tenant data", async () => {
  const sql = await readFile(rollbackPath, "utf8");
  assert.doesNotMatch(sql, /drop\s+(table|schema)|truncate\s+|delete\s+from/i);
  assert.doesNotMatch(sql, /grant\s+all/i);
  assert.match(sql, /tables and evidence are deliberately retained/i);
});
