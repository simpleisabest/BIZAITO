import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const routes = [
  ["overview", "src/app/[locale]/center/admin/page.tsx"],
  ["financial", "src/app/[locale]/center/admin/financial/page.tsx"],
  ["funnels", "src/app/[locale]/center/admin/funnels/page.tsx"],
  ["consultant", "src/app/[locale]/center/admin/instructors/page.tsx"],
  ["members", "src/app/[locale]/center/admin/members/page.tsx"],
  ["sales", "src/app/[locale]/center/admin/sales/page.tsx"],
  ["settings", "src/app/[locale]/center/admin/settings/page.tsx"],
  ["settlements", "src/app/[locale]/center/admin/settlements/page.tsx"],
];

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("all eight Center Admin pages enforce the canonical gate before presentation", async () => {
  for (const [name, path] of routes) {
    const source = await read(path);
    assert.match(source, /import \{ requireCenterAdminRoute \} from "@\/lib\/center\/admin-authorization";/, name);
    assert.match(source, /export default async function Page\(\{ params \}: PageProps</, name);
    const gate = source.indexOf("await requireCenterAdminRoute(locale)");
    const presentation = source.indexOf("return ");
    assert.ok(gate >= 0 && presentation > gate, `${name}: gate must precede presentation`);
  }
});

test("overview and settings keep loader defense after the page-entry gate", async () => {
  for (const path of [routes[0][1], routes[6][1]]) {
    const source = await read(path);
    assert.ok(source.indexOf("await requireCenterAdminRoute(locale)") < source.indexOf("await getCenterAdminModel()"));
  }
  const loader = await read("src/lib/center/admin-data.ts");
  assert.match(loader, /requireCurrentCenterAdmin\(\)/);
});

test("canonical authorization keeps server identity, center id, tenant, and role validation", async () => {
  const authorization = await read("src/lib/center/authorization.ts");
  const adminAuthorization = await read("src/lib/center/admin-authorization.ts");
  const policy = await read("src/lib/center/access-policy.ts");
  assert.match(authorization, /supabase\.auth\.getUser\(\)/);
  assert.match(authorization, /requested_center_id: requestedCenterId/);
  assert.match(authorization, /parseCenterContext\(data\[0\], authData\.user\.id, requestedCenterId\)/);
  assert.match(adminAuthorization, /isDedicatedCenterManagerContext\(context\)/);
  assert.match(policy, /row\.center_id !== requestedCenterId/);
  assert.match(policy, /row\.user_id !== authenticatedUserId/);
  assert.match(policy, /row\.tenant_scope/);
});

test("layout defense remains and pages add no alternate authority or mutation", async () => {
  const layout = await read("src/app/[locale]/center/admin/layout.tsx");
  assert.match(layout, /await requireCenterAdminRoute\(locale\)/);
  for (const [name, path] of routes) {
    const source = await read(path);
    assert.doesNotMatch(source, /createClient|supabase|\.rpc\(|\.from\(|insert\(|update\(|delete\(|use server/i, name);
  }
});

test("compatibility route retains Consultant terminology", async () => {
  const page = await read(routes[3][1]);
  const presentation = await read("src/components/center/center-people-presentation.tsx");
  assert.match(page, /kind="consultants"/);
  assert.match(presentation, /title: "Consultant 활동 상태"/);
  assert.match(presentation, /CENTER CONSULTANTS/);
  assert.doesNotMatch(presentation, /Instructor|강사/);
});
