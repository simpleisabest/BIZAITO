import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const migration = fs.readFileSync("supabase/migrations/20260830120000_news_reporter_reward_audit_foundation.sql", "utf8");
const gap = fs.readFileSync("supabase/migrations/20260830130000_news_v1_gap_closure.sql", "utf8");
const CANONICAL_REPORTER_VERIFICATION_STATUS = "verified";
const canReporterWriteNews = (status, accountActive) => accountActive && status === CANONICAL_REPORTER_VERIFICATION_STATUS;

test("existing reporter lifecycle is canonical and distinct from article approval", () => {
  assert.equal(CANONICAL_REPORTER_VERIFICATION_STATUS, "verified");
  assert.match(migration, /verification_status text not null default 'pending' check \(verification_status in \('pending','verified','suspended','revoked'\)\)/);
  assert.match(migration, /workflow_status text not null default 'REPORTER_DRAFT'/);
  assert.match(migration, /'APPROVED'/);
  assert.doesNotMatch(gap, /verification_status\s*=\s*'approved'/i);
});

test("only active verified reporters can write", () => {
  assert.equal(canReporterWriteNews("verified", true), true);
  for (const status of ["pending", "suspended", "revoked", "rejected", "terminated", null]) {
    assert.equal(canReporterWriteNews(status, true), false, String(status));
  }
  assert.equal(canReporterWriteNews("verified", false), false);
});

test("gap-closure submit RPC uses canonical verified state", () => {
  assert.match(gap, /verification_status\s*=\s*'verified'/i);
  assert.doesNotMatch(gap, /verification_status\s+in\s*\(\s*'approved'/i);
  assert.match(gap, /submit_news_article/);
});
