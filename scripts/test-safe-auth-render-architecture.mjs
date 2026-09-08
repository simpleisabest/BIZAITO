import assert from "node:assert/strict";
import fs from "node:fs/promises";
import test from "node:test";

const read = (file) => fs.readFile(file, "utf8");

test("safe fixture architecture is design-only and fail-closed", async () => {
  const design = await read("docs/project-reference/BIZAITO_SAFE_AUTH_RENDER_FIXTURE_ARCHITECTURE.md");
  assert.match(design, /C\. Architecture change required/);
  assert.match(design, /NODE_ENV === "test"/);
  assert.match(design, /No HTTP activation surface/);
  assert.match(design, /no roles\/permissions\/session\/user UUID/);
  assert.match(design, /SAFE FIXTURE REQUIRED/);
});

test("production auth remains connected to the canonical real session path", async () => {
  const [access, member] = await Promise.all([
    read("src/lib/auth/member-access.ts"),
    read("src/lib/member/member-center.ts"),
  ]);
  assert.match(access, /createClient\(\)/);
  assert.match(access, /supabase\.auth\.getUser\(\)/);
  assert.match(member, /requireMemberSession/);
  assert.match(member, /getCurrentMemberAccess/);
  assert.doesNotMatch(access + member, /x-bizaito-test|auth-bypass|mock-session/i);
});
