import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("production route remains fail-closed before any presentation or loader", async () => {
  const page = await read("src/app/[locale]/organization/admin/page.tsx");
  assert.match(page, /normalizeLocale/);
  assert.ok((page.match(/notFound\(\)/g) ?? []).length >= 2);
  assert.doesNotMatch(page, /organization-admin-foundation|supabase|\.from\(|\.rpc\(|getCurrentMemberAccess|organizationId|organization_id|searchParams/i);
});

test("test-only presentation contract contains only honest unavailable states", async () => {
  const source = await read("src/components/organizations/organization-admin-foundation.tsx");
  for (const state of ["PERMISSION_REQUIRED", "DATA_UNAVAILABLE", "ADMIN_UNAVAILABLE", "READ_ONLY_EMPTY"]) assert.match(source, new RegExp(`[\"']${state}[\"']`));
  for (const fake of ["AUTHORIZED", "MANAGER", "OWNER", "SUCCESS", "SAVED", "APPROVED"]) assert.doesNotMatch(source, new RegExp(`[\"']${fake}[\"']`));
  assert.doesNotMatch(source, /[\"']Dashboard[\"']|[\"']Members[\"']|[\"']Invites[\"']|[\"']CRM[\"']|회원 수|매출 합계/);
});

test("presentation has no authority, data, RPC, or mutation capability", async () => {
  const source = await read("src/components/organizations/organization-admin-foundation.tsx");
  assert.doesNotMatch(source, /supabase|\.from\(|\.rpc\(|insert\(|update\(|delete\(|use server|form action/i);
  assert.doesNotMatch(source, /role=|permission=|organizationId|organization_id|membership/i);
  assert.match(source, /저장, 승인, 초대 또는 역할 변경이 실행되지 않습니다/);
});

test("presentation exposes one safe action and accessible responsive structure", async () => {
  const source = await read("src/components/organizations/organization-admin-foundation.tsx");
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
  assert.equal((source.match(/<Link/g) ?? []).length, 1);
  assert.equal((source.match(/<button/g) ?? []).length, 0);
  assert.match(source, /aria-labelledby="organization-admin-title"/);
  assert.match(source, /min-h-12/);
  assert.match(source, /focus-visible:outline-4/);
  assert.match(source, /break-words/);
  assert.match(source, /조직 공개 안내로 돌아가기/);
});

test("production graph never imports the test-only presentation", async () => {
  const page = await read("src/app/[locale]/organization/admin/page.tsx");
  assert.doesNotMatch(page, /organization-admin-foundation/);
});
