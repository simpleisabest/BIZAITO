import { createHash } from "node:crypto";
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const MIGRATIONS = join(ROOT, "supabase", "migrations");
const MAINTENANCE_MANIFEST = join(ROOT, "config", "approved-maintenance.json");
const PERSISTENT_MANIFEST_DIR = join(ROOT, "artifacts", "db-deployments");
const TARGETS = Object.freeze({
  test: { name: "BIZAITO-TEST", ref: "gzmaxvukpgxkarenrdjy" },
  production: { name: "BIZAITO", ref: "kzokpjdcuqukcqjrqbeq" },
});

function hash(file) { return createHash("sha256").update(readFileSync(file)).digest("hex"); }
function cli() { return process.platform === "win32" ? join(ROOT, "node_modules", ".bin", "supabase.cmd") : join(ROOT, "node_modules", ".bin", "supabase"); }
function quoteForCmd(value) { return `"${value.replaceAll('"', '""')}"`; }
function run(args) {
  const isWindows = process.platform === "win32";
  const executable = isWindows ? [quoteForCmd(cli()), ...args.map(quoteForCmd)].join(" ") : cli();
  const r = spawnSync(executable, isWindows ? [] : args, {
    cwd: ROOT,
    encoding: "utf8",
    shell: isWindows,
  });
  return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}
function targetRef() { const p = join(ROOT, "supabase", ".temp", "project-ref"); return existsSync(p) ? readFileSync(p, "utf8").trim() : null; }
function approvedMaintenance(name, digest, sql) {
  if (!existsSync(MAINTENANCE_MANIFEST)) return false;
  const entries = JSON.parse(readFileSync(MAINTENANCE_MANIFEST, "utf8")).approved ?? [];
  const entry = entries.find((item) => item.migration === name && item.sha256 === digest);
  return Boolean(entry && entry.environment === "test" && entry.projectRef === TARGETS.test.ref && entry.operation === "exact-pk-delete" && entry.maxAffectedRows === 1
    && entry.requires?.includes("precondition-count-one") && entry.requires?.includes("transaction-local-protection") && entry.requires?.includes("append-only-restore")
    && /matching_rows\s*<>\s*1/i.test(sql) && /current_setting\('app\.data_engine_p1_maintenance_id',\s*true\)/i.test(sql)
    && /deleted_rows\s*<>\s*1/i.test(sql) && /\$append_only\$[\s\S]*APPEND_ONLY_DATA/i.test(sql));
}
function securityScan(sql, maintenance) {
  const blocked = [/\bDROP\s+(TABLE|SCHEMA)\b/i, /\bTRUNCATE\b/i, ...(maintenance ? [] : [/\bDELETE\s+FROM\b/i]), /DISABLE\s+ROW\s+LEVEL\s+SECURITY/i, /USING\s*\(\s*true\s*\)/i, /WITH\s+CHECK\s*\(\s*true\s*\)/i, /GRANT\s+ALL\s+ON\s+.*\s+TO\s+PUBLIC/i];
  return blocked.filter((re) => re.test(sql)).map((re) => re.source);
}

async function inspectMigrations() {
  const names = (await readdir(MIGRATIONS)).filter((n) => n.endsWith(".sql")).sort();
  return names.map((name) => { const file = join(MIGRATIONS, name); const sql = readFileSync(file, "utf8"); const digest = hash(file); const maintenance = approvedMaintenance(name, digest, sql); return { name, hash: digest, maintenanceException: maintenance, securityFindings: securityScan(sql, maintenance) }; });
}

async function pipeline(mode, environment) {
  const target = TARGETS[environment];
  const deploymentId = `dry-${Date.now()}`;
  const result = { deployment_id: deploymentId, environment, target, dry_run: mode !== "execute", remote_write: false, migration_apply: false, gates: {} };
  const ref = targetRef();
  result.gates.target = ref === target.ref;
  result.gates.cli_auth = run(["projects", "list", "--output", "json"]).ok;
  result.migrations = await inspectMigrations();
  result.gates.sql_security = result.migrations.filter((m) => /^20260830(120000|130000)_/.test(m.name)).every((m) => m.securityFindings.length === 0);
  result.quality_debt = result.migrations.filter((m) => m.securityFindings.length > 0).map((m) => ({ name: m.name, findings: m.securityFindings }));
  result.gates.backup = false; // Verified Remote DB recovery is required and is never inferred from source backups.
  result.gates.remote_schema = false;
  result.gates.remote_history = run(["migration", "list", "--linked"]).ok;
  result.plan = result.migrations.filter((m) => /^20260830(120000|130000)_/.test(m.name));
  result.status = result.gates.target && result.gates.cli_auth && result.gates.sql_security && result.gates.backup && result.gates.remote_schema ? "WOULD_ALLOW" : "BLOCKED";
  if (mode === "execute") result.status = "EXECUTION_DISABLED_UNTIL_EXPLICIT_APPROVAL";
  const manifestDir = mode === "dry-run"
    ? join(tmpdir(), "bizaito", "db-deployments")
    : PERSISTENT_MANIFEST_DIR;
  mkdirSync(manifestDir, { recursive: true });
  writeFileSync(join(manifestDir, `${deploymentId}.json`), JSON.stringify(result, null, 2));
  return result;
}

const command = process.argv[2] ?? "status";
const env = command.includes("production") ? "production" : "test";
const mode = process.argv.includes("--dry-run") || !process.argv.includes("--execute") ? "dry-run" : "execute";
if (command === "audit" || command === "status" || command === "deploy:test" || command === "deploy:production") {
  const result = await pipeline(mode, env);
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.status === "BLOCKED" && command.startsWith("deploy:") ? 2 : 0);
}
console.error("Usage: node scripts/supabase/deploy-pipeline.mjs [audit|status|deploy:test|deploy:production] [--dry-run]");
process.exit(1);
