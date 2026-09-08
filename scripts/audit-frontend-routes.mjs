import fs from "node:fs";
import path from "node:path";

const root = path.resolve("src/app");
const reportPath = path.resolve("docs/reports/FRONTEND_ROUTE_AUDIT_20260902.md");
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? walk(path.join(dir, entry.name)) : entry.name === "page.tsx" ? [path.join(dir, entry.name)] : []);
const toRoute = (file) => {
  const relative = path.relative(root, path.dirname(file)).replaceAll("\\", "/");
  return relative ? `/${relative}` : "/";
};

const domainRules = [
  ["AUTH", /^\/(login|signup|auth|join)/], ["MY", /^\/my/], ["CENTER", /^\/(\[locale\]\/)?center/],
  ["ADMIN", /^\/(admin|admin-preview|admin-login-preview)/], ["DATA", /^\/data/], ["SALES", /^\/ai-sales/],
  ["MARKETPLACE", /^\/market/], ["ACADEMY", /^\/academy/], ["PRO", /^\/pro/], ["PROJECTS", /^\/projects/],
  ["NEWS", /^\/(\[locale\]\/)?news/], ["TOOLS", /^\/tools/], ["COMMUNITY", /^\/(\[locale\]\/)?(community|qna|organizations|organization)/],
  ["PUBLIC", /^\/(\[locale\])?$/], ["PUBLIC", /^\/(pricing|help|legal|search|physical-ai|p|challenge-preview)/],
];
const domainFor = (route) => domainRules.find(([, pattern]) => pattern.test(route))?.[0] ?? "PUBLIC";
const previewPattern = /\b(DEMO|SYNTHETIC|Preview|preview|mock|fixture|연결 전|비활성|foundation|데이터 부족)\b/i;
const emptyPattern = /EmptyPanel|Skeleton|준비 중|placeholder|not implemented/i;

const rows = walk(root).sort().map((file) => {
  const source = fs.readFileSync(file, "utf8");
  const route = toRoute(file);
  let status = "COMPLETE UI";
  const notes = [];
  if (source.length < 450 || emptyPattern.test(source) && source.length < 1_200) { status = "SKELETON"; notes.push("짧은 foundation/empty-state 중심 구현"); }
  else if (previewPattern.test(source) || source.length < 1_400) { status = "PARTIAL UI"; notes.push("Preview·synthetic·비활성 경계 또는 제한된 화면 범위"); }
  if (route.startsWith("/[locale]") && rowsRouteEquivalent(route)) notes.push("비 locale route와 기능 중복 가능성 검토 필요");
  return { route, domain: domainFor(route), status, file: path.relative(process.cwd(), file).replaceAll("\\", "/"), notes: notes.join("; ") || "구조·상태·행동 요소가 존재함" };
});

function rowsRouteEquivalent(route) {
  const plain = route.replace(/^\/\[locale\]/, "/").replace(/\[slug\]/g, "[slug]");
  return fs.existsSync(path.join(root, plain.slice(1), "page.tsx"));
}

const expected = [
  ["PUBLIC", "/about"], ["PUBLIC", "/business"], ["PUBLIC", "/center"], ["PUBLIC", "/contact"],
  ["BUSINESS", "/business/dashboard"], ["BUSINESS", "/business/passport"], ["BUSINESS", "/business/score"], ["BUSINESS", "/business/opportunities"],
  ["CRM", "/business/leads"], ["CRM", "/business/pipeline"], ["REVENUE", "/revenue"], ["SETTLEMENT", "/settlement"],
  ["MARKETPLACE", "/market/products/[slug]"], ["MARKETPLACE", "/market/cart"], ["MARKETPLACE", "/market/checkout"],
  ["ACADEMY", "/academy/courses/[slug]"], ["ACADEMY", "/academy/instructors/[slug]"], ["AI AGENT", "/agents"],
  ["BI", "/bi"], ["INVESTOR", "/investor"], ["GLOBAL", "/global"], ["START KIT", "/start-kit"],
];
const routeSet = new Set(rows.map((row) => row.route));
const missing = expected.filter(([, route]) => !routeSet.has(route));
const count = (items, status) => items.filter((item) => item.status === status).length;
const domains = [...new Set([...rows.map((row) => row.domain), ...missing.map(([domain]) => domain)])].sort();
const scoreFor = (items, missingCount) => {
  const total = items.length + missingCount;
  return total ? Math.round(((count(items, "COMPLETE UI") + count(items, "PARTIAL UI") * .55 + count(items, "SKELETON") * .2) / total) * 100) : 0;
};

const lines = [
  "# BIZAITO Frontend Route Audit — 2026-09-02",
  "",
  "> Static source audit. COMPLETE UI means the route has substantial UI structure; it does not mean backend-connected, remotely applied, or Production-verified. PARTIAL and SKELETON are detected from explicit Preview/DEMO/disabled/foundation signals and source depth, then retained as conservative classifications.",
  "",
  "## Summary",
  "",
  `- Actual page source files audited: **${rows.length}**`,
  `- COMPLETE UI: **${count(rows, "COMPLETE UI")}**`,
  `- PARTIAL UI: **${count(rows, "PARTIAL UI")}**`,
  `- SKELETON: **${count(rows, "SKELETON")}**`,
  `- Explicit MASTER-scope missing routes: **${missing.length}**`,
  `- Weighted frontend source completion: **${scoreFor(rows, missing.length)}%**`,
  "- Production-ready: **not established by this audit**",
  "",
  "## Domain score",
  "",
  "| Domain | Complete | Partial | Skeleton | Missing | Weighted |",
  "|---|---:|---:|---:|---:|---:|",
  ...domains.map((domain) => {
    const items = rows.filter((row) => row.domain === domain);
    const miss = missing.filter(([candidate]) => candidate === domain).length;
    return `| ${domain} | ${count(items, "COMPLETE UI")} | ${count(items, "PARTIAL UI")} | ${count(items, "SKELETON")} | ${miss} | ${scoreFor(items, miss)}% |`;
  }),
  "",
  "## Actual routes",
  "",
  "| Route | Domain | Status | Evidence file | Basis |",
  "|---|---|---|---|---|",
  ...rows.map((row) => `| \`${row.route}\` | ${row.domain} | ${row.status} | \`${row.file}\` | ${row.notes} |`),
  "",
  "## Missing MASTER-scope routes",
  "",
  ...missing.map(([domain, route]) => `- ${domain}: \`${route}\``),
  "",
  "## Design-system evidence",
  "",
  "- Existing token and utility foundation: `src/app/globals.css`.",
  "- Shared layout/navigation: `src/components/layout/*`, `src/components/service-page-shell.tsx`.",
  "- Strong shared patterns: Header, mobile navigation, cards, status badges, empty panels, dialog motion, focus-visible and reduced-motion handling.",
  "- Gaps: no single shared Table/Pagination/Tooltip/Toast API; several preview pages embed page-local card/table patterns.",
  "",
  "## Interpretation boundary",
  "",
  "- Route existence is not Closed Loop completion.",
  "- Preview, DEMO, synthetic and disabled finance screens remain C/L at most.",
  "- Dynamic routes are counted once as source routes; locale variants are separate source files where they actually exist.",
  "- Build route count may exceed page source count because Next.js includes route handlers and generated/static variants.",
];

fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${lines.join("\n")}\n`, "utf8");
console.log(JSON.stringify({ audited: rows.length, complete: count(rows, "COMPLETE UI"), partial: count(rows, "PARTIAL UI"), skeleton: count(rows, "SKELETON"), missing: missing.length, weighted: scoreFor(rows, missing.length), report: reportPath }, null, 2));
