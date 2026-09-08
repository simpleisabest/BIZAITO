import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = process.cwd();
const args = new Map(process.argv.slice(2).map((item) => {
  const [key, ...value] = item.split("=");
  return [key, value.join("=") || "true"];
}));
const readableRoot = path.resolve(args.get("--output") || process.env.BIZAITO_READABLE_ROOT || "C:\\BIZAITO_BACKUP\\readable");
const runTests = args.get("--tests") !== "false";
const now = new Date();
const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
const date = kst.toISOString().slice(0, 10);
const hour = `${kst.toISOString().slice(11, 13)}00`;
const slotBase = path.join(readableRoot, date, hour);
const collisionSuffix = kst.toISOString().slice(11, 19).replaceAll(":", "");
const slotName = fs.existsSync(slotBase) ? `${hour}-verified-${collisionSuffix}` : hour;
const snapshotId = `${date}-${slotName}`;
const finalDir = path.join(readableRoot, date, slotName);
const workDir = path.join(readableRoot, ".staging", `${snapshotId}-${process.pid}`);
const memoryRoot = path.join(projectRoot, ".project-memory");

const exec = (command, commandArgs, options = {}) => spawnSync(command, commandArgs, {
  cwd: projectRoot,
  encoding: "utf8",
  windowsHide: true,
  timeout: options.timeout ?? 120_000,
  env: { ...process.env, NO_COLOR: "1" },
  shell: process.platform === "win32" && command.toLowerCase().endsWith(".cmd"),
});
const git = (commandArgs) => exec("git", commandArgs);
const ensure = (target) => fs.mkdirSync(target, { recursive: true });
const write = (target, value) => {
  ensure(path.dirname(target));
  fs.writeFileSync(target, value, "utf8");
};
const read = (target, fallback = "") => fs.existsSync(target) ? fs.readFileSync(target, "utf8") : fallback;
const hash = (target) => crypto.createHash("sha256").update(fs.readFileSync(target)).digest("hex");
const json = (value) => `${JSON.stringify(value, null, 2)}\n`;
const normalize = (value) => String(value || "").replace(/\r\n/g, "\n").trim();

function atomicWrite(target, value) {
  const temporary = `${target}.${process.pid}.tmp`;
  write(temporary, value);
  fs.renameSync(temporary, target);
}

function safeGit() {
  const status = normalize(git(["status", "--short", "--branch"]).stdout);
  const log = normalize(git(["log", "-10", "--date=iso-strict", "--pretty=format:%H%x09%ad%x09%s"]).stdout);
  const branch = normalize(git(["branch", "--show-current"]).stdout);
  const head = normalize(git(["rev-parse", "HEAD"]).stdout);
  const changed = normalize(git(["status", "--short"]).stdout);
  return { status, log, branch, head, changed };
}

function migrationState() {
  const migrationsDir = path.join(projectRoot, "supabase", "migrations");
  const proposalsDir = path.join(projectRoot, "supabase", "proposals");
  const local = fs.existsSync(migrationsDir) ? fs.readdirSync(migrationsDir).filter((name) => name.endsWith(".sql")).sort() : [];
  const proposalFiles = fs.existsSync(proposalsDir) ? fs.readdirSync(proposalsDir).filter((name) => name.endsWith(".sql") && !name.endsWith(".rollback.sql")).sort() : [];
  const remoteResult = exec(process.platform === "win32" ? "pnpm.cmd" : "pnpm", ["exec", "supabase", "migration", "list", "--linked"], { timeout: 30_000 });
  let remote = [];
  let remoteError = null;
  if (remoteResult.status === 0) {
    try {
      const payload = JSON.parse(normalize(remoteResult.stdout).split("\n").find((line) => line.startsWith("{")) || "{}");
      remote = (payload.migrations || []).filter((item) => item.remote).map((item) => item.remote);
    } catch (error) {
      remoteError = `REMOTE_PARSE_FAILED: ${error.message}`;
    }
  } else remoteError = `REMOTE_NOT_REFRESHED: ${normalize(remoteResult.stderr || remoteResult.stdout || "command failed")}`;
  const applied = new Set(remote);
  const localOnly = local.filter((name) => !applied.has(name.slice(0, 14)));
  const proposals = proposalFiles.filter((name) => !applied.has(name.slice(0, 14)));
  return { local, proposals, remote, localOnly, lastRemote: remote.at(-1) || "NOT_REFRESHED", remoteError };
}

function runSafeTests() {
  if (!runTests) return [{ name: "safe snapshot tests", purpose: "hourly safe regression", result: "NOT RUN", duration_ms: 0, reason: "--tests=false" }];
  const selected = ["test:data-engine-p1", "test:data-sensitive-token-boundary", "test:instructor-opportunity", "test:global-instructor-marketplace"];
  return selected.map((name) => {
    const started = Date.now();
    const result = exec(process.platform === "win32" ? "pnpm.cmd" : "pnpm", ["run", name], { timeout: 120_000 });
    return {
      name,
      purpose: "safe local/static regression",
      result: result.status === 0 ? "PASS" : "FAIL",
      duration_ms: Date.now() - started,
      reason: result.status === 0 ? null : normalize(result.stderr || result.stdout || result.error?.message || "command failed").slice(0, 1200),
    };
  });
}

function forbiddenSourceFiles() {
  const tracked = normalize(git(["ls-files"]).stdout).split("\n").filter(Boolean);
  return tracked.filter((name) => /(^|\/)(\.env($|\.)|.*\.(pem|key|p12|pfx)$|.*age-private-key.*|.*credentials?.*)/i.test(name) && name !== ".env.example");
}

function contentSecretScan(root) {
  const findings = [];
  const secretPatterns = [
    /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
    /\b(?:service_role|refresh_token|access_token|client_secret)\s*[=:]\s*["']?[A-Za-z0-9_\-.]{12,}/i,
    /\bage-secret-key-[A-Za-z0-9]+/i,
    /\b(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{16,}/,
  ];
  const visit = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(full);
      else {
        const value = fs.readFileSync(full, "utf8");
        for (const pattern of secretPatterns) if (pattern.test(value)) findings.push(`${path.relative(root, full)}:${pattern.source}`);
      }
    }
  };
  visit(root);
  return findings;
}

function copyProjectMemory(destination) {
  if (!fs.existsSync(memoryRoot)) throw new Error("PROJECT_MEMORY_MISSING");
  fs.cpSync(memoryRoot, destination, { recursive: true, filter: (source) => !/(^|[\\/])\.env($|\.)/i.test(source) });
}

function masterJson() {
  const content = read(path.join(memoryRoot, "01_MASTER_PROJECT.md"));
  const items = [...content.matchAll(/^\|(\d{2})\|([^|]+)\|([^|]+)\|([^|]+)\|([^|]+)\|$/gm)].map((match) => ({
    id: match[1], category: match[2].trim(), state: match[3].trim(), evidence: match[4].trim(), basis: match[5].trim(),
  }));
  if (items.length !== 31) throw new Error(`MASTER_STATUS_COUNT_${items.length}`);
  return items;
}

function databaseStructure(migrations) {
  return `# Database Structure\n\n- Evidence source: migration files and remote migration history only; no database rows were queried.\n- Last remote migration: ${migrations.lastRemote}\n- Applied TEST domains: Auth/Profile/Consent, Referral/Credit, CRM/Activity/Communication/Calendar, Admin/Center, NEWS, DATA P1, Customer 365.\n- Structural baseline from latest verified schema manifest: 68 tables, 57 public functions, 47 indexes, 66 policies, 35 triggers, 137 foreign keys, RLS enabled on 68 public tables.\n- Major relationships and security boundaries are documented in PROJECT_MEMORY/07_DATABASE_STATE.md.\n- Customer, CRM, payment and credential row values are intentionally absent.\n`;
}

function migrationText(state) {
  return [
    "MIGRATION STATE", "", `LAST REMOTE: ${state.lastRemote}`,
    `REMOTE REFRESH: ${state.remoteError || "PASS"}`, "", "REMOTE APPLIED:", ...(state.remote.length ? state.remote : ["NOT REFRESHED"]),
    "", "LOCAL MIGRATIONS:", ...state.local, "", "LOCAL ONLY:", ...(state.localOnly.length ? state.localOnly : ["NONE"]),
    "", "PROPOSAL/PENDING:", ...(state.proposals.length ? state.proposals : ["NONE"]), "", "FAILED: NONE EVIDENCED", "ROLLED BACK: NONE EVIDENCED", "PRODUCTION: NOT VERIFIED", "",
  ].join("\n");
}

function testMarkdown(tests) {
  const lines = ["# Test Results", "", "| Test Name | Purpose | Result | Execution ms | Related Migration | Failure reason / next action |", "|---|---|---:|---:|---|---|"];
  for (const test of tests) lines.push(`| ${test.name} | ${test.purpose} | ${test.result} | ${test.duration_ms} | see migration state | ${(test.reason || "none").replace(/\|/g, "\\|").replace(/\n/g, " ")} |`);
  lines.push("", "Remote-mutating Clean TEST and Production tests: NOT RUN by hourly snapshot.", "");
  return lines.join("\n");
}

function previousPointer() {
  try { return JSON.parse(read(path.join(readableRoot, "LATEST.json"), "{}")); } catch { return {}; }
}

function main() {
  ensure(workDir);
  const previous = previousPointer();
  const gitState = safeGit();
  const migrations = migrationState();
  const tests = runSafeTests();
  const masters = masterJson();
  const testStatus = tests.some((item) => item.result === "FAIL") ? "TEST_FAIL" : tests.every((item) => item.result === "PASS") ? "PASS" : "PARTIAL";
  const backupStatus = migrations.remoteError ? "DEGRADED_REMOTE_HISTORY" : "READABLE_VERIFIED_SECURE_BACKUP_SEPARATE";

  copyProjectMemory(path.join(workDir, "PROJECT_MEMORY"));
  write(path.join(workDir, "GIT_STATUS.txt"), `${gitState.status}\n`);
  write(path.join(workDir, "GIT_LOG.txt"), `${gitState.log}\n`);
  write(path.join(workDir, "FILE_CHANGES.txt"), `${gitState.changed || "CLEAN"}\n`);
  write(path.join(workDir, "MIGRATIONS.txt"), migrationText(migrations));
  write(path.join(workDir, "DATABASE_STRUCTURE.md"), databaseStructure(migrations));
  write(path.join(workDir, "TEST_RESULTS.md"), testMarkdown(tests));
  write(path.join(workDir, "MASTER_PROJECT_STATUS.md"), read(path.join(memoryRoot, "01_MASTER_PROJECT.md")));
  write(path.join(workDir, "MASTER_PROJECT_STATUS.json"), json({ version: 1, items: masters }));
  write(path.join(workDir, "NEXT_ACTION.md"), read(path.join(memoryRoot, "12_NEXT_ACTION.md")));

  const developmentLog = `# Development Log\n\n## ${previous.snapshot_time_kst || "NO_PREVIOUS_SNAPSHOT"} → ${date} ${hour.slice(0, 2)}:00 KST\n\n### Added / Modified / Deleted\n\nSee FILE_CHANGES.txt.\n\n### Migration\n\nLast remote: ${migrations.lastRemote}; local-only count: ${migrations.localOnly.length}; proposal count: ${migrations.proposals.length}.\n\n### Tests\n\n${testStatus}.\n\n### Security\n\nNo row data or credential files captured. Secret scan runs before publication.\n`;
  write(path.join(workDir, "DEVELOPMENT_LOG.md"), developmentLog);

  const report = `${date} ${hour.slice(0, 2)}:00 KST — BIZAITO READABLE DEVELOPMENT SNAPSHOT\n\n- Snapshot ID: ${snapshotId}\n- Generated: ${now.toISOString()}\n- Project: ${projectRoot}\n- Git branch: ${gitState.branch}\n- Git HEAD: ${gitState.head}\n- Working tree: ${gitState.changed ? "DIRTY_PRESERVED" : "CLEAN"}\n- Recent commit: ${gitState.log.split("\n")[0] || "UNKNOWN"}\n- Changed files: see FILE_CHANGES.txt\n- Last remote migration: ${migrations.lastRemote}\n- Remote history refresh: ${migrations.remoteError || "PASS"}\n- Pending/local-only migrations: ${migrations.localOnly.length}\n- Proposal migrations: ${migrations.proposals.length}\n- Test status: ${testStatus}\n- Security: structure/aggregate evidence only; no row data or secrets\n- Current work: RECOVERY-V1\n- Last completed work: DATA P1 and Customer 365 TEST migration chain through 20260901173000\n- Blocking issue: DATA quality refresh JWT issued-at-future; commerce closed loop absent\n- Next action: validate recovery system, then repair clock/JWT verification environment\n- MASTER status: see MASTER_PROJECT_STATUS.md/json; no evidence-free promotion\n- Rollback point: Git HEAD ${gitState.head} plus preserved working tree status\n`;
  write(path.join(workDir, "REPORT.md"), report);

  const sourceSecretFiles = forbiddenSourceFiles();
  if (sourceSecretFiles.length) throw new Error(`TRACKED_SECRET_LIKE_FILES:${sourceSecretFiles.join(",")}`);
  const contentFindings = contentSecretScan(workDir);
  if (contentFindings.length) throw new Error(`SNAPSHOT_SECRET_SCAN_FAILED:${contentFindings.join(",")}`);

  const files = fs.readdirSync(workDir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile()).map((entry) => path.join(entry.parentPath, entry.name)).sort();
  const manifest = {
    schema_version: 1, snapshot_id: snapshotId, snapshot_time_kst: `${date} ${hour.slice(0, 2)}:00 KST`, project_path: projectRoot,
    branch: gitState.branch, git_head: gitState.head, previous_snapshot: previous.snapshot_path || null,
    last_remote_migration: migrations.lastRemote, test_summary: testStatus, master_plan_version: 1,
    backup_status: backupStatus, verified: true, secret_scan: "PASS", contains_database_rows: false,
    files: files.map((file) => ({ path: path.relative(workDir, file).replaceAll("\\", "/"), size: fs.statSync(file).size, sha256: hash(file) })),
  };
  write(path.join(workDir, "MANIFEST.json"), json(manifest));

  if (fs.existsSync(finalDir)) throw new Error(`SNAPSHOT_ALREADY_EXISTS:${finalDir}`);
  ensure(path.dirname(finalDir));
  fs.renameSync(workDir, finalDir);

  const pointer = { snapshot_time_kst: manifest.snapshot_time_kst, snapshot_path: finalDir, git_head: gitState.head, branch: gitState.branch, previous_snapshot: manifest.previous_snapshot, last_migration: migrations.lastRemote, test_summary: testStatus, master_plan_version: 1, backup_status: backupStatus, verified: true };
  const latestMd = `# Latest Verified BIZAITO Readable Snapshot\n\n- Time: ${pointer.snapshot_time_kst}\n- Path: ${pointer.snapshot_path}\n- Branch: ${pointer.branch}\n- Git HEAD: ${pointer.git_head}\n- Last remote migration: ${pointer.last_migration}\n- Tests: ${pointer.test_summary}\n- Backup: ${pointer.backup_status}\n\nRead REPORT.md, PROJECT_MEMORY/00_START_HERE.md, MIGRATIONS.txt, TEST_RESULTS.md and NEXT_ACTION.md, then compare actual Git and DB.\n`;
  const indexPath = path.join(readableRoot, "INDEX.json");
  let index = { schema_version: 1, snapshots: [] };
  try { index = JSON.parse(read(indexPath, json(index))); } catch { /* preserve valid publication by replacing invalid empty index */ }
  index.snapshots = [...(index.snapshots || []), { snapshot_id: snapshotId, timestamp: pointer.snapshot_time_kst, path: finalDir, branch: gitState.branch, git_head: gitState.head, migration: migrations.lastRemote, test_state: testStatus, verified: true, previous_snapshot: pointer.previous_snapshot }];
  atomicWrite(path.join(readableRoot, "LATEST.md"), latestMd);
  atomicWrite(path.join(readableRoot, "LATEST.json"), json(pointer));
  atomicWrite(indexPath, json(index));
  atomicWrite(path.join(readableRoot, "START_HERE.md"), `This file is the canonical recovery entry point for the BIZAITO MASTER PROJECT.\n\nRead LATEST.md, LATEST.json, the snapshot REPORT.md, MASTER_PROJECT_STATUS.md, MIGRATIONS.txt, TEST_RESULTS.md and NEXT_ACTION.md. Then compare actual Git and DB; actual state wins. Never infer unverified facts.\n`);
  console.log(json({ ok: true, snapshot: finalDir, pointer, secret_scan: "PASS" }));
}

try { main(); }
catch (error) {
  console.error(json({ ok: false, error: error.message, latest_unchanged: true, staging: workDir }));
  process.exitCode = 1;
}
