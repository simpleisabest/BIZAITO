import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("production admin content has a server authorization boundary", async () => {
  const [layout, authorization, policy] = await Promise.all([
    read("src/app/admin/layout.tsx"),
    read("src/lib/admin/authorization.ts"),
    read("src/lib/admin/access-policy.ts"),
  ]);

  assert.match(layout, /await requireAdminShellAccess\(\)/);
  assert.match(authorization, /getDirectPermissionContext\("content\.moderate"\)/);
  assert.match(authorization, /supabase\.auth\.getUser\(\)/);
  assert.match(authorization, /rpc\("get_current_admin_context"\)/);
  assert.match(authorization, /if \(!context\) notFound\(\)/);
  assert.match(policy, /row\.user_id !== authenticatedUserId/);
  assert.match(policy, /admin\.access/);
});

test("preview isolation cannot be enabled by a client-supplied header", async () => {
  const [proxy, rootLayout, previewLayout, centerLayout] = await Promise.all([
    read("src/proxy.ts"),
    read("src/app/layout.tsx"),
    read("src/app/admin-preview/layout.tsx"),
    read("src/app/center-preview/layout.tsx"),
  ]);

  assert.match(proxy, /requestHeaders\.delete\("x-bizaito-local-admin-preview"\)/);
  assert.match(proxy, /internalPreviewPrefixes/);
  assert.match(proxy, /"\/admin-preview"/);
  assert.match(proxy, /"\/center-preview"/);
  assert.match(proxy, /process\.env\.NODE_ENV !== "development"/);
  assert.match(proxy, /status:\s*404/);
  assert.match(rootLayout, /get\("x-bizaito-local-admin-preview"\) === "1"/);
  assert.match(previewLayout, /process\.env\.NODE_ENV !== "development"/);
  assert.match(centerLayout, /process\.env\.NODE_ENV !== "development"/);
});

test("admin navigation is not part of the public shell", async () => {
  const [shell, layout, navigation] = await Promise.all([
    read("src/components/layout/route-aware-shell.tsx"),
    read("src/app/admin/layout.tsx"),
    read("src/config/admin/navigation.ts"),
  ]);

  assert.match(shell, /isProtectedAdminRoute/);
  assert.match(shell, /if \(isAdminRoute\)/);
  assert.match(layout, /getAdminNavigation\(context\)/);
  assert.doesNotMatch(navigation, /localStorage|query|searchParams|client/i);
});

test("admin UI does not contain service-role or mutation controls", async () => {
  const files = [
    "src/app/admin/page.tsx",
    "src/app/admin/campaigns/page.tsx",
    "src/components/admin/admin-shell.tsx",
    "src/config/admin/navigation.ts",
  ];
  const source = (await Promise.all(files.map(read))).join("\n");

  assert.doesNotMatch(source, /SUPABASE_SERVICE_ROLE_KEY|createAdminClient|service_role/i);
  assert.doesNotMatch(source, /fetch\(|execute\s+sql|raw\s+db|delete\s+from/i);
});

test("preview presentations remain demo-only and do not call privileged services", async () => {
  const files = [
    "src/app/admin-preview/page.tsx",
    "src/app/admin-preview/centers/page.tsx",
    "src/app/center-preview/page.tsx",
  ];
  const source = (await Promise.all(files.map(read))).join("\n");

  assert.doesNotMatch(source, /supabase|createClient|createAdminClient|service[_-]?role/i);
  assert.doesNotMatch(source, /navigator\.serviceWorker|Notification\.requestPermission|pushManager/i);
  assert.doesNotMatch(source, /fetch\(|axios|openai|weather/i);
});

test("dev signup service-role endpoint is explicitly unavailable outside development", async () => {
  const source = await read("src/app/api/auth/dev-signup/route.ts");
  assert.match(source, /process\.env\.NODE_ENV !== "development"/);
  assert.match(source, /status: 404/);
  assert.match(source, /isLoopbackRequest\(request\)/);
  assert.match(source, /localhost.*127\.0\.0\.1.*\[::1\]/s);
  assert.match(source, /invalid_origin/);
});
