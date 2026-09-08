import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const script = fs.readFileSync(path.join(root, "scripts/recovery/readable-snapshot.mjs"), "utf8");
const memory = path.join(root, ".project-memory");

test("canonical project memory is complete", () => {
  for (let index = 0; index <= 16; index += 1) {
    const prefix = String(index).padStart(2, "0");
    assert.ok(fs.readdirSync(memory).some((name) => name.startsWith(`${prefix}_`)), `missing ${prefix}`);
  }
  assert.match(fs.readFileSync(path.join(memory, "00_START_HERE.md"), "utf8"), /^This is the canonical AI recovery entry point/);
});

test("master project preserves exactly 31 categories", () => {
  const value = fs.readFileSync(path.join(memory, "01_MASTER_PROJECT.md"), "utf8");
  assert.equal([...value.matchAll(/^\|\d{2}\|/gm)].length, 31);
  assert.match(value, /\|31\|START KIT\|/);
});

test("snapshot publication is atomic and secret-safe", () => {
  assert.match(script, /SNAPSHOT_SECRET_SCAN_FAILED/);
  assert.match(script, /contains_database_rows: false/);
  assert.match(script, /fs\.existsSync\(slotBase\) \? `\$\{hour\}-verified-/);
  assert.ok(script.indexOf("contentSecretScan(workDir)") < script.indexOf("fs.renameSync(workDir, finalDir)"));
  assert.ok(script.indexOf("fs.renameSync(workDir, finalDir)") < script.indexOf('atomicWrite(path.join(readableRoot, "LATEST.md")'));
});

test("snapshot separates remote, local-only and proposal migrations", () => {
  assert.match(script, /REMOTE APPLIED:/);
  assert.match(script, /LOCAL ONLY:/);
  assert.match(script, /PROPOSAL\/PENDING:/);
  assert.match(script, /PRODUCTION: NOT VERIFIED/);
});

test("hourly tests exclude remote-mutating suites", () => {
  assert.doesNotMatch(script, /test:data-engine-p1:clean-test/);
  assert.match(script, /Remote-mutating Clean TEST and Production tests: NOT RUN/);
});
