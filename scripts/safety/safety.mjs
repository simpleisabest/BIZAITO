import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const backupRoot = process.env.BIZAITO_BACKUP_ROOT || (process.platform === 'win32' ? 'C:\\CodexBackups\\bizaito' : path.join(os.homedir(), 'CodexBackups', 'bizaito'));
const now = new Date();
const stamp = now.toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const safeEnvNames = ['NEXT_PUBLIC_SUPABASE_URL','NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY','SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID','SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET','SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_ID','SUPABASE_AUTH_EXTERNAL_KAKAO_CLIENT_SECRET','SUPABASE_AUTH_EXTERNAL_NAVER_CLIENT_ID','SUPABASE_AUTH_EXTERNAL_NAVER_CLIENT_SECRET'];

const run = (command, args, options = {}) => spawnSync(command, args, { cwd: root, encoding: 'utf8', windowsHide: true, ...options });
const git = (args) => run('git', args);
const ensure = (dir) => fs.mkdirSync(dir, { recursive: true });
const write = (file, content) => { ensure(path.dirname(file)); fs.writeFileSync(file, content, 'utf8'); };
function envManifest() {
  const files = ['.env', '.env.local', '.env.development', '.env.production'];
  const values = new Map();
  for (const file of files) {
    const full = path.join(root, file);
    if (!fs.existsSync(full)) continue;
    for (const line of fs.readFileSync(full, 'utf8').split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z][A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (match) values.set(match[1], Boolean(match[2]));
    }
  }
  return safeEnvNames.map((name) => `${name}=${values.get(name) ? 'PRESENT' : 'MISSING'}`).join('\n');
}

function secretFiles() {
  const ignored = new Set(['.env.example']);
  return fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isFile() && /(^\.env|\.pem$|\.key$|secret|credential)/i.test(e.name) && !ignored.has(e.name)).map((e) => e.name);
}

function gitStatus() { return git(['status', '--short']).stdout || ''; }
function migrationList() {
  const dir = path.join(root, 'supabase', 'migrations');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.sql')).sort() : [];
}

function safeRoots() {
  const roots = ['src', 'supabase', 'docs', 'scripts'];
  const files = ['package.json', 'package-lock.json', 'pnpm-lock.yaml', 'yarn.lock', 'tsconfig.json', 'next.config.ts', 'next.config.js', '.gitignore', '.env.example', 'PROJECT_PLAN.md'];
  return { roots, files };
}

function copySafeSnapshot(destination) {
  const { roots, files } = safeRoots();
  for (const item of roots) {
    const source = path.join(root, item);
    if (fs.existsSync(source)) fs.cpSync(source, path.join(destination, item), { recursive: true, filter: (src) => !/(node_modules|\.next|dist|build|coverage|\.env(?:\.|$)|\.codex[\\/]checkpoints|\.log$)/i.test(src) });
  }
  for (const item of files) {
    const source = path.join(root, item);
    if (fs.existsSync(source)) { ensure(destination); fs.copyFileSync(source, path.join(destination, item)); }
  }
}

function dbBackup() {
  const destination = path.join(backupRoot, 'database', stamp);
  ensure(destination);
  const file = path.join(destination, 'public-schema-data.sql');
  const result = run('docker', ['exec', 'supabase_db_bizaito', 'pg_dump', '-U', 'postgres', '-d', 'postgres', '--schema=public', '--no-owner', '--no-privileges', '--exclude-table-data=public.calendar_connections']);
  if (result.status !== 0) {
    write(path.join(backupRoot, 'logs', `${stamp}-db-backup.log`), result.stderr || result.stdout || 'docker pg_dump failed');
    return { ok: false, path: destination, error: 'Local Docker/Supabase backup failed; see log.' };
  }
  write(file, result.stdout);
  write(path.join(destination, 'manifest.json'), JSON.stringify({ createdAt: now.toISOString(), scope: 'public schema and data', excludedData: ['public.calendar_connections'], secretValuesStored: false }, null, 2));
  return { ok: true, path: destination };
}

function snapshot() {
  const destination = path.join(backupRoot, 'working', stamp);
  ensure(destination);
  copySafeSnapshot(path.join(destination, 'source'));
  write(path.join(destination, 'git-status.txt'), gitStatus());
  write(path.join(destination, 'git-diff.patch'), git(['diff', '--binary']).stdout || '');
  write(path.join(destination, 'git-diff-cached.patch'), git(['diff', '--cached', '--binary']).stdout || '');
  const db = dbBackup();
  const manifest = { createdAt: now.toISOString(), branch: git(['branch', '--show-current']).stdout.trim(), head: git(['rev-parse', 'HEAD']).stdout.trim(), migrations: migrationList(), env: envManifest(), databaseBackup: db, secretFilesExcluded: secretFiles(), quality: 'not run by snapshot' };
  write(path.join(destination, 'manifest.json'), JSON.stringify(manifest, null, 2));
  return { ok: db.ok, path: destination, db };
}

function quality() {
  const result = run(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'check'], { shell: process.platform === 'win32' });
  return { ok: result.status === 0, output: `${result.stdout || ''}${result.stderr || ''}`, error: result.error?.message || null };
}

function secretScan() {
  const tracked = (git(['ls-files']).stdout || '').split(/\r?\n/).filter(Boolean);
  const staged = (git(['diff', '--cached', '--name-only']).stdout || '').split(/\r?\n/).filter(Boolean);
  const candidates = [...new Set([...tracked, ...staged])];
  const suspicious = candidates.filter((f) => /(^|\/)(\.env$|\.env\.|.*\.pem$|.*\.key$|.*secret.*|.*credential.*)/i.test(f) && f !== '.env.example');
  return { ok: suspicious.length === 0, files: suspicious, excluded: secretFiles() };
}

function stable() {
  const scan = secretScan();
  if (!scan.ok) return { ok: false, error: `Secret-like files detected: ${scan.files.join(', ')}` };
  const check = quality();
  if (!check.ok) return { ok: false, error: 'Quality gate failed; stable checkpoint was not created.' };
  const snap = snapshot();
  if (!snap.ok) return { ok: false, error: 'Database backup failed; stable checkpoint was not created.', snapshot: snap };
  const status = gitStatus().trim();
  if (status) {
    const add = git(['add', '-A']);
    if (add.status !== 0) return { ok: false, error: 'Git staging failed.' };
    const commit = git(['commit', '-m', 'checkpoint: automated stable checkpoint']);
    if (commit.status !== 0) return { ok: false, error: 'Git commit failed.' };
    const tag = `checkpoint-stable-${stamp}`;
    const tagResult = git(['tag', tag]);
    if (tagResult.status !== 0) return { ok: false, error: `Tag creation failed for ${tag}.` };
    const stablePath = path.join(backupRoot, 'stable', tag);
    ensure(stablePath);
    write(path.join(stablePath, 'manifest.json'), JSON.stringify({ createdAt: now.toISOString(), commit: git(['rev-parse', 'HEAD']).stdout.trim(), tag, workingSnapshot: snap.path, databaseBackup: snap.db.path, quality: 'PASS', secretValuesStored: false }, null, 2));
    return { ok: true, commit: git(['rev-parse', 'HEAD']).stdout.trim(), tag, snapshot: snap.path, stableManifest: stablePath };
  }
  const tag = (git(['tag', '--list', 'checkpoint-stable-*']).stdout || '').trim().split(/\r?\n/).filter(Boolean).sort().pop() || 'none';
  const stablePath = path.join(backupRoot, 'stable', tag);
  ensure(stablePath);
  write(path.join(stablePath, 'manifest.json'), JSON.stringify({ createdAt: now.toISOString(), commit: git(['rev-parse', 'HEAD']).stdout.trim(), tag, workingSnapshot: snap.path, databaseBackup: snap.db.path, quality: 'PASS', secretValuesStored: false }, null, 2));
  return { ok: true, commit: git(['rev-parse', 'HEAD']).stdout.trim(), tag, snapshot: snap.path, stableManifest: stablePath };
}

function list() {
  for (const scope of ['working', 'stable', 'database']) {
    const dir = path.join(backupRoot, scope);
    const entries = fs.existsSync(dir) ? fs.readdirSync(dir).sort().reverse() : [];
    console.log(`${scope}: ${entries.join(', ') || 'none'}`);
  }
}

function status() {
  const latest = (scope) => { const dir = path.join(backupRoot, scope); return fs.existsSync(dir) ? (fs.readdirSync(dir).sort().reverse()[0] || 'none') : 'none'; };
  console.log('BIZAITO SAFETY STATUS');
  console.log(`Last Working Snapshot: ${latest('working')}`);
  const stableTags = (git(['tag', '--list', 'checkpoint-stable-*']).stdout || '').trim().split(/\r?\n/).filter(Boolean).sort().reverse();
  console.log(`Last Stable Checkpoint: ${stableTags[0] || latest('stable')}`);
  console.log(`Last DB Backup: ${latest('database')}`);
  console.log(`Git Status: ${gitStatus() ? 'CHANGED' : 'CLEAN'}`);
  console.log(`Recovery Readiness: ${gitStatus() ? 'REVIEW REQUIRED' : 'READY'}`);
}

const command = process.argv[2] || 'status';
const result = command === 'backup:snapshot' ? snapshot() : command === 'backup:db' ? dbBackup() : command === 'safety:check' ? quality() : command === 'checkpoint:stable' ? stable() : command === 'checkpoint:list' ? list() : command === 'recovery:status' ? status() : { ok: false, error: `Unknown command: ${command}` };
if (result && typeof result === 'object' && result.ok === false) { console.error(JSON.stringify(result, null, 2)); process.exitCode = 1; }
else if (result && typeof result === 'object' && command !== 'recovery:status') console.log(JSON.stringify(result, null, 2));
