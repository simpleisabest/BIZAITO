import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src/app");
const out = path.resolve("docs/reports/PHASE4_REMAINING_ROUTE_INVENTORY_20260903.md");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
const files = walk(root);
const pages = files.filter((file) => file.endsWith(`${path.sep}page.tsx`)).sort();
const components = walk(path.resolve("src/components")).filter((file) => file.endsWith(".tsx"));
const capabilitiesSource = fs.readFileSync(path.resolve("src/config/capabilities.ts"), "utf8");
const capabilities = (capabilitiesSource.match(/capability\(\{id:/g) || []).length;
const critical = new Set(["/", "/customer-maker", "/market-maker", "/opportunity-maker", "/my", "/my/marketing", "/business", "/news", "/center-preview", "/center-preview/financial"]);
const migrated = new Set(["/academy", "/pro", "/projects", "/market", "/data", "/tools", "/search", "/[locale]/help", "/[locale]/help/[slug]", "/[locale]/qna/ask", "/[locale]/community/ask"]);
const routeOf = (file) => { const rel = path.relative(root, path.dirname(file)).replaceAll("\\", "/"); return rel ? `/${rel}` : "/"; };
const domainOf = (route) => route.startsWith("/admin-preview") ? "PREVIEW" : route.startsWith("/admin") ? "ADMIN" : route.startsWith("/my") ? "MEMBER" : /financial/.test(route) ? "FINANCIAL" : /\/center/.test(route) ? "CENTER" : /news|blog/.test(route) ? "NEWS/BLOG" : route.startsWith("/business") ? "BUSINESS" : route.startsWith("/data") ? "DATA" : route.startsWith("/tools") ? "TOOLS" : route.startsWith("/pro") ? "PRO" : route.startsWith("/academy") ? "ACADEMY" : route.startsWith("/projects") ? "PROJECTS" : route.startsWith("/market") ? "MARKET" : /login|signup|auth|join/.test(route) ? "AUTH" : route.includes("preview") ? "PREVIEW" : "PUBLIC";
const userOf = (domain) => ["MEMBER"].includes(domain) ? "MEMBER" : ["ADMIN", "CENTER", "FINANCIAL"].includes(domain) ? domain : ["AUTH"].includes(domain) ? "GUEST/MEMBER" : "PUBLIC";
const nearest = (file, name) => { let dir = path.dirname(file); while (dir.startsWith(root)) { if (fs.existsSync(path.join(dir, name))) return path.relative(process.cwd(), path.join(dir, name)).replaceAll("\\", "/"); dir = path.dirname(dir); } return "NONE"; };
const text = (source, pattern) => pattern.test(source) ? "YES" : "NO";
const rows = pages.map((file) => {
  const source = fs.readFileSync(file, "utf8"); const route = routeOf(file); const domain = domainOf(route);
  const preview = /PREVIEW|SYNTHETIC|COMING SOON|연결 전|준비 중|foundation/i.test(source);
  const skeleton = /WorkspaceFeaturePlaceholder|ServicePageShell/.test(source) && !migrated.has(route);
  const status = migrated.has(route) || critical.has(route) ? "VERIFIED UI" : skeleton ? "SKELETON" : preview ? "PREVIEW" : "PARTIAL";
  const imports = [...source.matchAll(/from\s+["'](@\/components\/[^"']+)/g)].map((m) => m[1].split("/").slice(0, 4).join("/")).join(", ") || "page-local";
  const next = text(source, /<Link|<button|redirect\(|notFound\(/);
  const priority = critical.has(route) || migrated.has(route) ? "EXCLUDE/PASS" : ["PUBLIC", "DATA", "TOOLS", "PRO", "ACADEMY", "PROJECTS", "MARKET"].includes(domain) ? "P1" : domain === "MEMBER" ? "P1" : ["BUSINESS", "CENTER", "FINANCIAL"].includes(domain) ? "P2" : "P3";
  return { route, domain, purpose: (source.match(/description:\s*["']([^"']+)/)?.[1] || source.match(/title=["']([^"']+)/)?.[1] || "소스 검토 필요").slice(0, 80), user: userOf(domain), status, shell: imports, mobile: text(source, /sm:|md:|lg:|xl:|overflow-x-auto|min-w-0/), loading: nearest(file, "loading.tsx"), error: nearest(file, "error.tsx"), empty: text(source, /empty|없습니다|데이터 부족|준비 중|Empty/i), next, priority };
});
const counts = (key) => Object.fromEntries([...new Set(rows.map((r) => r[key]))].sort().map((value) => [value, rows.filter((r) => r[key] === value).length]));
const lines = [
  "# Phase 4 Remaining Route Inventory — 2026-09-03", "", "> Static source inventory. VERIFIED UI means the current frontend contract was regression/browser checked; it does not imply backend, production, permission, transaction, or remote DB readiness.", "",
  "## Actual counts", "", `- Page Source: **${pages.length}**`, `- Components: **${components.length}**`, `- Capabilities: **${capabilities}**`, `- Layouts: **${files.filter((f)=>f.endsWith(`${path.sep}layout.tsx`)).length}**`, `- Loading boundaries: **${files.filter((f)=>f.endsWith(`${path.sep}loading.tsx`)).length}**`, `- Error boundaries: **${files.filter((f)=>f.endsWith(`${path.sep}error.tsx`)).length}**`, "",
  "## Classification", "", `- Domain counts: ${JSON.stringify(counts("domain"))}`, `- UI status counts: ${JSON.stringify(counts("status"))}`, `- Priority counts: ${JSON.stringify(counts("priority"))}`, "",
  "## Route queue", "", "| Route | Domain | Purpose | User | UI status | Shared components | Mobile | Loading | Empty | Error | Next action | Priority |", "|---|---|---|---|---|---|---:|---|---:|---|---:|---|",
  ...rows.map((r) => `| \`${r.route}\` | ${r.domain} | ${r.purpose.replaceAll("|", "\\|")} | ${r.user} | ${r.status} | ${r.shell.replaceAll("|", "\\|")} | ${r.mobile} | \`${r.loading}\` | ${r.empty} | \`${r.error}\` | ${r.next} | ${r.priority} |`), "",
  "## Remaining order", "", ...rows.filter((r)=>r.priority!=="EXCLUDE/PASS").sort((a,b)=>a.priority.localeCompare(b.priority)||a.route.localeCompare(b.route)).map((r)=>`- ${r.priority} · ${r.domain} · \`${r.route}\` · ${r.status}`), "",
  "## Safety interpretation", "", "- Missing loading/error boundaries are prioritized by usage and async behavior, not created mechanically.", "- PREVIEW/SKELETON does not become ACTIVE without backend evidence.", "- Phase 4 queue excludes Phase 3 critical journeys unless regression repair is required.", "- Remote DB, Production, RLS, Auth policy, payments and financial transactions remain unchanged.", "",
];
fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, `${lines.join("\n")}\n`);
console.log(JSON.stringify({ pages: pages.length, components: components.length, capabilities, layouts: files.filter((f)=>f.endsWith(`${path.sep}layout.tsx`)).length, loading: files.filter((f)=>f.endsWith(`${path.sep}loading.tsx`)).length, errors: files.filter((f)=>f.endsWith(`${path.sep}error.tsx`)).length, report: out }, null, 2));
