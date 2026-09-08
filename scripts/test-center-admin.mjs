import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

import { isDedicatedCenterManagerContext, parseCenterContext } from "../src/lib/center/access-policy.ts";

const centerA = "11111111-1111-4111-8111-111111111111";
const centerB = "22222222-2222-4222-8222-222222222222";
const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";

function context(overrides = {}) {
  return parseCenterContext({
    user_id: userId, center_id: centerA, center_code: "center-a", center_name: "Center A",
    center_type: "physical", center_status: "active", tenant_scope: "center",
    center_role: "center_manager", permission_codes: ["center.read"], ...overrides,
  }, userId, centerA);
}

test("only a dedicated active center manager enters Center Admin", () => {
  assert.equal(isDedicatedCenterManagerContext(context()), true);
  assert.equal(isDedicatedCenterManagerContext(null), false);
  assert.equal(isDedicatedCenterManagerContext(context({ center_role: "center_staff" })), false);
  assert.equal(isDedicatedCenterManagerContext(context({ tenant_scope: "global", center_role: "super_admin" })), false);
  assert.equal(isDedicatedCenterManagerContext(context({ center_status: "suspended" })), false);
});

test("member, instructor, journalist, and creator global roles cannot satisfy center context", () => {
  for (const role of ["user", "instructor", "journalist", "contributor"]) {
    assert.equal(isDedicatedCenterManagerContext(context({ center_role: role })), false);
  }
});

test("a valid manager context cannot be replayed for another center", () => {
  const row = { user_id: userId, center_id: centerA, center_code: "center-a", center_name: "Center A", center_type: "physical", center_status: "active", tenant_scope: "center", center_role: "center_manager", permission_codes: ["center.read"] };
  assert.equal(parseCenterContext(row, userId, centerB), null);
});

test("all requested Center Admin routes exist", async () => {
  for (const path of ["page.tsx", "members/page.tsx", "instructors/page.tsx", "sales/page.tsx", "settlements/page.tsx", "funnels/page.tsx", "settings/page.tsx"]) {
    await access(new URL(`../src/app/[locale]/center/admin/${path}`, import.meta.url));
  }
});

test("Center Admin navigation separates finance from revenue and local preview keeps a finance entry", async () => {
  const shell = await readFile(new URL("../src/components/center/center-admin-shell.tsx", import.meta.url), "utf8");
  assert.match(shell, /"financial", "금융"/);
  assert.match(shell, /"settlements", "매출·정산"/);
  assert.match(shell, /\/center-preview\/admin\/financial/);
  assert.doesNotMatch(shell, /\["financial", "매출·정산"/);
});

test("query layer derives center scope on the server and never accepts a caller center id", async () => {
  const source = await readFile(new URL("../src/lib/center/admin-data.ts", import.meta.url), "utf8");
  assert.match(source, /requireCurrentCenterAdmin\(\)/);
  assert.match(source, /\.eq\("id", context\.centerId\)/);
  assert.match(source, /center\.id !== context\.centerId/);
  assert.doesNotMatch(source, /password/i);
});

test("sales and settlements remain read-only foundation", async () => {
  const sales = await readFile(new URL("../src/app/[locale]/center/admin/sales/page.tsx", import.meta.url), "utf8");
  const settlements = await readFile(new URL("../src/app/[locale]/center/admin/settlements/page.tsx", import.meta.url), "utf8");
  const presentation = await readFile(new URL("../src/components/center/center-commerce-presentation.tsx", import.meta.url), "utf8");
  assert.match(sales, /kind="sales"/);
  assert.match(settlements, /kind="settlements"/);
  assert.match(presentation, /<button type="button" disabled/);
  assert.match(presentation, /결제, 승인, 환불, 정산, 보류 해제, 송금 또는 지급을 실행하지 않습니다/);
  assert.doesNotMatch(`${sales}\n${settlements}\n${presentation}`, /insert\(|update\(|delete\(|rpc\(/);
});
