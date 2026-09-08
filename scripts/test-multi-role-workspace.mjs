import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

import { buildWorkspaceContexts, canAggregateContext } from "../src/lib/workspace/multi-role-context.ts";

const read = (path) => fs.readFileSync(path, "utf8");
const overview = read("src/components/my/unified-workspace-overview.tsx");
const page = read("src/app/my/page.tsx");
const standard = read("docs/project-reference/BIZAITO_MULTI_ROLE_UNIFIED_WORKSPACE_STANDARD.md");
const localPreview = read("src/app/admin-preview/unified-workspace/page.tsx");

test("workspace contexts preserve membership identity without inventing consultant authority", () => {
  const center = { centerId: "10000000-0000-4000-8000-000000000001", centerCode: "a", centerName: "Center A", centerType: "physical", centerStatus: "active", tenantScope: "center", centerRole: "center_manager" };
  const contexts = buildWorkspaceContexts([center]);
  const consultant = contexts.find((item) => item.kind === "consulting");
  assert.equal(contexts.find((item) => item.kind === "center")?.scopeSource, `center_memberships:${center.centerId}`);
  assert.ok(consultant);
  assert.equal(consultant.status, "gate_required");
  assert.equal(canAggregateContext(consultant), false);
});

test("unified Today uses real member queries and labels its scope", () => {
  assert.match(page, /getAccessibleCenters\(\)/);
  assert.match(overview, /props|today/);
  assert.match(overview, /MEMBER SCOPE/);
  assert.match(overview, /sales_activities/);
  assert.doesNotMatch(overview, /고객 상담 4|센터 신규회원 3|Follow-up 5/);
});

test("consultant remains an honest preview and context UI cannot elevate permission", () => {
  assert.match(overview, /SYNTHETIC PREVIEW/);
  assert.match(overview, /Consultant role·assignment·customer scope의 실제 Backend contract가 없어/);
  assert.match(overview, /선택으로 권한이나 DATA 범위를 바꾸지 않습니다/);
  assert.doesNotMatch(overview, /setRole|role switch|permission.*true/i);
});

test("inventory distinguishes reusable foundations from proposals and E2E gates", () => {
  for (const phrase of ["REUSABLE", "MISSING / PROPOSAL REQUIRED", "PROPOSAL ONLY", "E2E REQUIRED", "EXACTLY ONE DISTRIBUTION TYPE"]) assert.match(standard, new RegExp(phrase));
});

test("local visual preview cannot be mistaken for permission-backed workspace", () => {
  assert.match(localPreview, /SYNTHETIC LOCAL PREVIEW · NO AUTHORITY/);
  assert.match(localPreview, /centers=\{\[\]\}/);
  assert.match(localPreview, /todayCount: 0/);
  assert.doesNotMatch(localPreview, /getAccessibleCenters|supabase|role.*true/i);
});
