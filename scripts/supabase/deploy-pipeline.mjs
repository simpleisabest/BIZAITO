import { createHash } from "node:crypto";
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { readdir } from "node:fs/promises";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const MIGRATIONS = join(ROOT, "supabase", "migrations");
const MANIFEST_DIR = join(ROOT, "artifacts", "db-deployments");
const TARGETS = Object.freeze({
  test: { name: "BIZAITO-TEST", ref: "hluhlcfrikryaqzmoqat" },
  production: { name: "BIZAITO", ref: "kzokpjdcuqukcqjrqbeq" },
});

function hash(file) { return createHash("sha256").update(readFileSync(file)).digest("hex"); }
function cli() { return process.platform === "win32" ? join(ROOT, "node_modules", ".bin", "supabase.cmd") : join(ROOT, "node_modules", ".bin", "supabase"); }
function run(args) { const r = spawnSync(cli(), args, { cwd: ROOT, encoding: "utf8", shell: process.platform === "win32" }); return { ok: r.status === 0, out: `${r.stdout ?? ""}${r.stderr ?? ""}` }; }
function targetRef() { const p = join(ROOT, "supabase", ".temp", "project-ref"); return existsSync(p) ? readFileSync(p, "utf8").trim() : null; }
function securityScan(sql) {
  const blocked = [/\bDROP\s+(TABLE|SCHEMA)\b/i, /\bTRUNCATE\b/i, /\bDELETE\s+FROM\b/i, /DISABLE\s+ROW\s+LEVEL\s+SECURITY/i, /USING\s*\(\s*true\s*\)/i, /WITH\s+CHECK\s*\(\s*true\s*\)/i, /GRANT\s+ALL\s+ON\s+.*\s+TO\s+PUBLIC/i];
  return blocked.filter((re) => re.test(sql)).map((re) => re.source);
}

async function inspectMigrations() {
  const names = (await readdir(MIGRATIONS)).filter((n) => n.endsWith(".sql")).sort();
  return names.map((name) => { const file = join(MIGRATIONS, name); const sql = readFileSync(file, "utf8"); return { name, hash: hash(file), securityFindings: securityScan(sql) }; });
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
  mkdirSync(MANIFEST_DIR, { recursive: true });
  writeFileSync(join(MANIFEST_DIR, `${deploymentId}.json`), JSON.stringify(result, null, 2));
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
