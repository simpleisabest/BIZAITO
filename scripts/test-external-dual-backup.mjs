import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const script = fs.readFileSync(path.join(root, "scripts/recovery/external-dual-backup.ps1"), "utf8");
const config = JSON.parse(fs.readFileSync(path.join(root, "scripts/recovery/external-dual-backup-targets.json"), "utf8"));

test("targets are label and physical-disk bound without drive letters", () => {
  assert.deepEqual(config.targets.map((item) => item.volumeLabel), ["BIZAITO_A", "BIZAITO_B"]);
  assert.equal(new Set(config.targets.map((item) => item.diskSerialNumber)).size, 2);
  assert.equal(new Set(config.targets.map((item) => item.diskUniqueIdSha256)).size, 2);
  assert.equal(config.targets.some((item) => "driveLetter" in item), false);
  assert.match(script, /TARGET_SERIAL_MISMATCH/);
  assert.match(script, /TARGET_DISK_ID_MISMATCH/);
});

test("backup excludes artifacts and secrets", () => {
  for (const token of ["node_modules", "\\.next", "\\.git", "docs/reports/screenshots", "\\^\\\\.env", "pem\\|key\\|p12\\|pfx"]) {
    assert.match(script, new RegExp(token));
  }
  assert.match(script, /STAGED_SECRET_SCAN_FAILED/);
});

test("manifest and checksum verification fail closed", () => {
  assert.match(script, /MANIFEST_MISSING/);
  assert.match(script, /Security\.Cryptography\.SHA256/);
  assert.match(script, /Missing = \$missing/);
  assert.match(script, /ChecksumFailures = \$checksumFailures/);
  assert.match(script, /LATEST_VERIFY_FAILED/);
  assert.match(script, /DAILY_VERIFY_FAILED/);
  assert.match(script, /sourceFingerprint/);
  assert.match(script, /UNCHANGED_VERIFIED/);
});

test("retention preserves history and does not delete target backups", () => {
  assert.match(script, /'DAILY\\' \+ \(Get-Date -Format 'yyyy-MM-dd'\)/);
  assert.doesNotMatch(script, /Remove-Item[^\n]*(BIZAITO_BACKUP|latestRoot|dailyRoot|targetRoot)/i);
  assert.match(script, /DEVICE NOT AVAILABLE/);
});
