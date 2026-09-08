import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { isValidOrganizationInviteCode, normalizeInviteCode } from "../src/lib/organizations/foundation.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("invite code validation accepts format only and fails closed", () => {
  assert.equal(normalizeInviteCode(" org-ab12cd34 "), "ORG-AB12CD34");
  assert.equal(isValidOrganizationInviteCode("ORG-AB12CD34"), true);
  for (const code of ["", "ORG-DEMO001", "../admin", "ORG-AB12CD3!", "ORG-AB12CD345"]) assert.equal(isValidOrganizationInviteCode(code), false);
});

test("route exposes only evidence-backed frontend states", async () => {
  const source = (await Promise.all([read("src/app/join/[code]/page.tsx"), read("src/components/organizations/join-invitation-presentation.tsx")])).join("\n");
  for (const state of ["INVALID_CODE", "AUTH_REQUIRED", "BACKEND_UNAVAILABLE"]) assert.match(source, new RegExp(`[\"']${state}[\"']`));
  for (const state of ["EXPIRED", "REVOKED", "ALREADY_USED", "ALREADY_JOINED", "SUCCESS"]) assert.doesNotMatch(source, new RegExp(`[\"']${state}[\"']`));
});

test("valid format is never presented as verified or completed", async () => {
  const source = await read("src/components/organizations/join-invitation-presentation.tsx");
  assert.match(source, /코드 형식만 확인했습니다/);
  assert.match(source, /가입이 실행되지 않으며 멤버십도 생성되지 않습니다/);
  assert.doesNotMatch(source, /가입 완료|초대 승인|가입 성공/);
});

test("FE-A1 contains no database, RPC, persistence, or mutation capability", async () => {
  const source = (await Promise.all([read("src/app/join/[code]/page.tsx"), read("src/components/organizations/join-invitation-presentation.tsx")])).join("\n");
  assert.doesNotMatch(source, /supabase|\.rpc\(|\.from\(|insert\(|update\(|delete\(|use server/i);
  assert.doesNotMatch(source, /organizationId|organization_id|membershipId|membership_id/);
});

test("navigation and accessibility contracts are safe", async () => {
  const source = await read("src/components/organizations/join-invitation-presentation.tsx");
  assert.match(source, /\/login\?reason=session_required&next=/);
  assert.match(source, /encodeURIComponent\(`\/join\/\$\{code\}`\)/);
  assert.match(source, /\/ko\/help\/organization-registration/);
  assert.equal((source.match(/<Link/g) ?? []).length, 1);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
  assert.equal((source.match(/<button/g) ?? []).length, 0);
  assert.match(source, /min-h-12/);
  assert.match(source, /focus-visible:outline-4/);
  assert.match(source, /break-all/);
  assert.match(source, /<dt[^>]*>전달된 초대 코드<\/dt>/);
});
