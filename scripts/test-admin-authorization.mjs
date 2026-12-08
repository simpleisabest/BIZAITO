import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  contextHasPermission,
  parseAdminContext,
} from "../src/lib/admin/access-policy.ts";

const migrationPath = new URL(
  "../supabase/migrations/20260829170000_create_admin_authorization_foundation.sql",
  import.meta.url,
);
const rollbackPath = new URL(
  "../supabase/proposals/20260829170000_create_admin_authorization_foundation.rollback.sql",
  import.meta.url,
);

test("unauthenticated and ordinary members are denied", () => {
  assert.equal(parseAdminContext(null, "user-1"), null);
  assert.equal(
    parseAdminContext(
      {
        user_id: "user-1",
        account_status: "active",
        role_codes: ["user"],
        permission_codes: [],
      },
      "user-1",
    ),
    null,
  );
});

test("inactive and mismatched users are denied", () => {
  const row = {
    user_id: "admin-1",
    account_status: "suspended",
    role_codes: ["admin"],
    permission_codes: ["admin.access"],
  };
  assert.equal(parseAdminContext(row, "admin-1"), null);
  assert.equal(
    parseAdminContext({ ...row, account_status: "active" }, "attacker-1"),
    null,
  );
});

test("an active authorized context is accepted and missing permission denied", () => {
  const context = parseAdminContext(
    {
      user_id: "admin-1",
      account_status: "active",
      role_codes: ["support_admin"],
      permission_codes: ["admin.access", "members.read"],
    },
    "admin-1",
  );

  assert.ok(context);
  assert.equal(contextHasPermission(context, "members.read"), true);
  assert.equal(contextHasPermission(context, "security.manage"), false);
});

test("migration keeps admin RPCs away from PUBLIC and anon", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /revoke all on function public\.get_current_admin_context\(\) from public, anon/i);
  assert.match(sql, /revoke all on function public\.has_admin_permission\(text\) from public, anon/i);
  assert.match(sql, /revoke all on function public\.bootstrap_super_admin\(uuid, text\) from public, anon, authenticated/i);
  assert.match(sql, /grant execute on function public\.bootstrap_super_admin\(uuid, text\) to service_role/i);
  assert.doesNotMatch(sql, /grant execute[^;]+bootstrap_super_admin[^;]+to\s+(public|anon|authenticated)/i);
});

test("audit storage is append-only for application roles", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.match(sql, /revoke all on table public\.admin_audit_logs from public, anon, authenticated/i);
  assert.match(sql, /private\.write_admin_audit_event/);
  assert.doesNotMatch(sql, /grant\s+(insert|update|delete)[^;]+admin_audit_logs[^;]+authenticated/i);
  assert.doesNotMatch(sql, /create policy[^;]+admin_audit_logs[^;]+for\s+(insert|update|delete)/i);
});

test("migration does not auto-promote admin users or delete data", async () => {
  const sql = await readFile(migrationPath, "utf8");
  assert.doesNotMatch(sql, /update\s+public\.user_roles/i);
  assert.doesNotMatch(sql, /delete\s+from|truncate\s+|drop\s+table/i);
  assert.match(sql, /protect_last_super_admin_assignment/);
});

test("rollback is compensating and preserves evidence", async () => {
  const sql = await readFile(rollbackPath, "utf8");
  assert.doesNotMatch(sql, /grant\s+all|delete\s+from|truncate\s+|drop\s+/i);
  assert.match(sql, /does not restore broad grants/i);
  assert.match(sql, /admin_audit_logs and all audit evidence/i);
});

test("admin pages preserve server authorization boundaries", async () => {
  const layout = await readFile(new URL("../src/app/command/layout.tsx", import.meta.url), "utf8");
  const campaignPage = await readFile(new URL("../src/app/command/campaigns/page.tsx", import.meta.url), "utf8");
  const shell = await readFile(new URL("../src/components/layout/route-aware-shell.tsx", import.meta.url), "utf8");

  assert.match(layout, /await requireAdminAccess\(\)/);
  assert.match(campaignPage, /await requirePermission\("data\.read"\)/);
  assert.match(shell, /pathname === "\/command" \|\|\s*pathname\.startsWith\("\/command\/"\)/);
  assert.match(shell, /if \(isAdminRoute\)/);
});

test("admin UI does not introduce service-role or raw database controls", async () => {
  const files = [
    "../src/app/command/page.tsx",
    "../src/app/command/campaigns/page.tsx",
    "../src/components/admin/admin-shell.tsx",
    "../src/config/admin/navigation.ts",
  ];
  const source = (await Promise.all(files.map((file) => readFile(new URL(file, import.meta.url), "utf8")))).join("\n");

  assert.doesNotMatch(source, /SUPABASE_SERVICE_ROLE_KEY|createAdminClient|service_role/i);
  assert.doesNotMatch(source, /sql editor|execute\s+sql|raw\s+db\s+browser/i);
  assert.match(source, /Not connected|연결 안 됨/i);
});
