import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const script = readFileSync(new URL("./recovery/create-isolated-external-recovery.ps1", import.meta.url), "utf8");

test("isolated recovery is identity-bound, health-gated and append-only", () => {
  assert.match(script, /volumeLabel/);
  assert.match(script, /diskSerialNumber/);
  assert.match(script, /diskUniqueIdSha256/);
  assert.match(script, /TARGET_HEALTH_BLOCKER/);
  assert.match(script, /APPEND_ONLY_TARGET_ALREADY_EXISTS/);
  assert.doesNotMatch(script, /BIZAITO_BACKUP\\LATEST|BIZAITO_BACKUP\\DAILY/);
});

test("isolated recovery excludes secrets and independently verifies every payload hash", () => {
  assert.match(script, /STAGED_SECRET_SCAN_FAILED/);
  assert.match(script, /Get-FileHash/);
  assert.match(script, /RECOVERY_VERIFY_FAILED/);
  assert.match(script, /ChecksumFailures/);
});
