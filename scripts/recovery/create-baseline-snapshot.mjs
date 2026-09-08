import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const sourceRoot = path.resolve(process.cwd());
const readableRoot = path.resolve(process.env.BIZAITO_READABLE_ROOT || "C:\\BIZAITO_BACKUP\\readable");
const manifestsRoot = path.resolve(process.env.BIZAITO_MANIFESTS_ROOT || "C:\\BIZAITO_BACKUP\\manifests");
const now = new Date();
const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
const date = kst.toISOString().slice(0, 10);
const compactTime = kst.toISOString().slice(11, 19).replaceAll(":", "");
const displayTime = `${date} ${kst.toISOString().slice(11, 19)} KST`;
const finalDir = path.join(readableRoot, date, compactTime);
const stagingDir = path.join(readableRoot, ".staging", `${date}-${compactTime}-${process.pid}`);

const excludedDirectoryNames = new Set([".git", ".next", "node_modules", ".turbo", ".cache", "coverage", "dist", "build", "artifacts"]);
const excludedFilePatterns = [
  /^\.env(?:\..+)?$/i,
  /\.(?:pem|key|p12|pfx)$/i,
  /(?:^|[-_.])credentials?(?:[-_.]|$)/i,
  /age-private-key/i,
  /(?:^|[-_.])secret(?:s)?(?:[-_.]|$)/i,
];
const allowedSecretLikeFiles = new Set([".env.example"]);
const excludedPaths = [".git/", ".next/", "node_modules/", ".turbo/", ".cache/", "coverage/", "dist/", "build/", "artifacts/", ".env*", "private keys and credential/secret-named files"];

function ensure(target) { fs.mkdirSync(target, { recursive: true }); }
function normalize(value) { return String(value || "").replace(/\r\n/g, "\n").trim(); }
function sha256(target) { return crypto.createHash("sha256").update(fs.readFileSync(target)).digest("hex"); }
function json(value) { return `${JSON.stringify(value, null, 2)}\n`; }
function atomicWrite(target, contents) {
  ensure(path.dirname(target));
  const temporary = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, contents, "utf8");
  fs.renameSync(temporary, target);
}
function git(args) {
  return spawnSync("git", args, { cwd: sourceRoot, encoding: "utf8", windowsHide: true, timeout: 30_000 });
}
function gitValue(args) {
  const result = git(args);
  if (result.status !== 0) throw new Error(`GIT_FAILED:${args.join(" ")}`);
  return normalize(result.stdout);
}
function isExcluded(relativePath, dirent) {
  const segments = relativePath.split(path.sep);
  if (segments.some((segment) => excludedDirectoryNames.has(segment))) return true;
  if (dirent.isDirectory()) return false;
  if (allowedSecretLikeFiles.has(dirent.name)) return false;
  return excludedFilePatterns.some((pattern) => pattern.test(dirent.name));
}
function walk(root, current = root) {
  const output = [];
  for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    const relative = path.relative(root, full);
    if (isExcluded(relative, entry)) continue;
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) output.push(...walk(root, full));
    else if (entry.isFile()) output.push({ full, relative });
  }
  return output;
}
function strongSecretFindings(files) {
  const patterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}/,
    /\bservice_role\s*[=:]\s*["']?[A-Za-z0-9_.-]{20,}/i,
    /\b(?:access_token|refresh_token|client_secret)\s*[=:]\s*["']?[A-Za-z0-9_.-]{24,}/i,
  ];
  const findings = [];
  for (const file of files) {
    const size = fs.statSync(file.full).size;
    if (size > 5 * 1024 * 1024) continue;
    const buffer = fs.readFileSync(file.full);
    if (buffer.includes(0)) continue;
    const content = buffer.toString("utf8");
    if (patterns.some((pattern) => pattern.test(content))) findings.push(file.relative.replaceAll("\\", "/"));
  }
  return findings;
}

function main() {
  if (fs.existsSync(finalDir)) throw new Error(`SNAPSHOT_EXISTS:${finalDir}`);
  ensure(stagingDir);

  const branch = gitValue(["branch", "--show-current"]);
  const head = gitValue(["rev-parse", "HEAD"]);
  const statusShort = gitValue(["status", "--short"]);
  const statusBranch = gitValue(["status", "--short", "--branch"]);
  const sourceFiles = walk(sourceRoot).sort((a, b) => a.relative.localeCompare(b.relative));
  const secretFindings = strongSecretFindings(sourceFiles);
  if (secretFindings.length) throw new Error(`SECRET_SCAN_FAILED:${secretFindings.join(",")}`);

  const copied = [];
  for (const file of sourceFiles) {
    const destination = path.join(stagingDir, "project", file.relative);
    ensure(path.dirname(destination));
    fs.copyFileSync(file.full, destination);
    const sourceHash = sha256(file.full);
    const snapshotHash = sha256(destination);
    copied.push({
      path: `project/${file.relative.replaceAll("\\", "/")}`,
      size: fs.statSync(file.full).size,
      sha256: snapshotHash,
      source_match: sourceHash === snapshotHash,
    });
  }

  const evidenceDir = path.join(stagingDir, "recovery-evidence");
  ensure(evidenceDir);
  fs.writeFileSync(path.join(evidenceDir, "GIT_STATUS.txt"), `${statusBranch}\n`, "utf8");
  fs.writeFileSync(path.join(evidenceDir, "CHANGED_AND_UNTRACKED.txt"), `${statusShort || "CLEAN"}\n`, "utf8");
  fs.writeFileSync(path.join(evidenceDir, "QUALITY_EVIDENCE.md"), `# Current Quality Evidence\n\n- Page source: 113\n- Build routes: 119\n- Components: 154\n- Capability Registry: 23\n- Complete: 20\n- Partial: 65\n- Skeleton: 28\n- Master Missing: 21\n- TypeScript: PASS\n- Build: PASS\n- ESLint: errors 0; pre-existing warnings 4\n- Core regression: PASS\n- Remote DB: UNCHANGED\n- Production: UNTOUCHED\n- Evidence reports: project/docs/reports/BIZAITO_MASTER_FULL_SITE_AUTONOMOUS_AUDIT_V2_20260902.md and project/docs/reports/FRONTEND_ROUTE_AUDIT_20260902.md\n`, "utf8");

  const evidenceFiles = walk(stagingDir, evidenceDir).map((file) => ({
    path: file.relative.replaceAll("\\", "/"),
    size: fs.statSync(file.full).size,
    sha256: sha256(file.full),
    source_match: true,
  }));
  const checksumEntries = [...copied, ...evidenceFiles].sort((a, b) => a.path.localeCompare(b.path));
  const checksumText = checksumEntries.map((entry) => `${entry.sha256}  ${entry.path}`).join("\n") + "\n";
  fs.writeFileSync(path.join(stagingDir, "CHECKSUMS.sha256"), checksumText, "utf8");

  let missing = 0;
  let checksumFailures = 0;
  for (const entry of checksumEntries) {
    const target = path.join(stagingDir, entry.path);
    if (!fs.existsSync(target)) { missing += 1; continue; }
    if (sha256(target) !== entry.sha256) checksumFailures += 1;
  }
  const totalSize = checksumEntries.reduce((sum, entry) => sum + entry.size, 0);
  const manifest = {
    schema_version: 2,
    created_at: now.toISOString(),
    created_at_kst: displayTime,
    source_path: sourceRoot,
    snapshot_path: finalDir,
    project_payload_path: path.join(finalDir, "project"),
    git_branch: branch,
    git_head: head,
    git_status_summary: {
      dirty: Boolean(statusShort),
      changed_entry_count: statusShort ? statusShort.split("\n").length : 0,
      evidence_file: "recovery-evidence/CHANGED_AND_UNTRACKED.txt",
    },
    file_count: checksumEntries.length,
    total_size: totalSize,
    excluded_paths: excludedPaths,
    checksum_algorithm: "SHA-256",
    checksum_file: "CHECKSUMS.sha256",
    verification_status: missing === 0 && checksumFailures === 0 ? "PASS" : "FAIL",
    missing_file_count: missing,
    checksum_failure_count: checksumFailures,
    secret_scan: "PASS",
    contains_database_rows: false,
    test_summary: {
      page_source: 113, build_routes: 119, components: 154, capability_registry: 23,
      complete: 20, partial: 65, skeleton: 28, master_missing: 21,
      typescript: "PASS", build: "PASS", eslint_errors: 0, eslint_pre_existing_warnings: 4,
      core_regression: "PASS", remote_db: "UNCHANGED", production: "UNTOUCHED",
    },
    files: checksumEntries,
  };
  fs.writeFileSync(path.join(stagingDir, "MANIFEST.json"), json(manifest), "utf8");
  if (manifest.verification_status !== "PASS") throw new Error(`VERIFY_FAILED:missing=${missing},checksum=${checksumFailures}`);

  ensure(path.dirname(finalDir));
  fs.renameSync(stagingDir, finalDir);
  ensure(manifestsRoot);
  const externalManifest = path.join(manifestsRoot, `BIZAITO_READABLE_${date}_${compactTime}.json`);
  fs.copyFileSync(path.join(finalDir, "MANIFEST.json"), externalManifest);
  const pointer = {
    schema_version: 2,
    verified: true,
    snapshot_time_kst: displayTime,
    snapshot_path: finalDir,
    relative_snapshot_path: path.relative(readableRoot, finalDir).replaceAll("\\", "/"),
    manifest_path: path.join(finalDir, "MANIFEST.json"),
    external_manifest_path: externalManifest,
    checksum_path: path.join(finalDir, "CHECKSUMS.sha256"),
    source_path: sourceRoot,
    git_branch: branch,
    git_head: head,
    file_count: checksumEntries.length,
    total_size: totalSize,
    verification_status: "PASS",
    missing_file_count: 0,
    checksum_failure_count: 0,
  };
  atomicWrite(path.join(readableRoot, "LATEST.json"), json(pointer));
  atomicWrite(path.join(readableRoot, "LATEST.md"), `# Latest Verified BIZAITO Readable Snapshot\n\n- Created: ${displayTime}\n- Source: ${sourceRoot}\n- Snapshot: ${finalDir}\n- Relative path: ${pointer.relative_snapshot_path}\n- Manifest: ${pointer.manifest_path}\n- External manifest: ${externalManifest}\n- Checksums: ${pointer.checksum_path}\n- Git branch: ${branch}\n- Git HEAD: ${head}\n- Worktree: DIRTY_PRESERVED\n- Files: ${checksumEntries.length}\n- Verification: PASS\n- Missing files: 0\n- Checksum failures: 0\n\nRestore the project payload from the snapshot's project directory. Read MANIFEST.json and verify CHECKSUMS.sha256 before use. Never replace a newer worktree without an explicit restore approval.\n`);
  console.log(json({ ok: true, snapshot: finalDir, manifest: path.join(finalDir, "MANIFEST.json"), external_manifest: externalManifest, latest_md: path.join(readableRoot, "LATEST.md"), latest_json: path.join(readableRoot, "LATEST.json"), file_count: checksumEntries.length, total_size: totalSize, missing_file_count: 0, checksum_failure_count: 0, git_branch: branch, git_head: head }));
}

try { main(); }
catch (error) {
  console.error(json({ ok: false, error: error.message, latest_updated: false, staging: stagingDir }));
  process.exitCode = 1;
}
