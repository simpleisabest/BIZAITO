import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const cwd = process.cwd();
const appRoot = path.join(cwd, "src", "app");
const componentRoot = path.join(cwd, "src", "components");
const configRoot = path.join(cwd, "src", "config");
const reportDir = path.join(cwd, "docs", "reports");
const inventoryPath = path.join(reportDir, "FRONTEND_RENEWAL_INVENTORY.md");
const clickReportPath = path.join(reportDir, "GLOBAL_CLICK_AUDIT.md");
const matrixPath = path.join(reportDir, "CLICK_AUDIT_MATRIX.json");

const slash = (value) => value.replaceAll("\\", "/");
const relative = (value) => slash(path.relative(cwd, value));
const walk = (root) => fs.existsSync(root)
  ? fs.readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
      const item = path.join(root, entry.name);
      return entry.isDirectory() ? walk(item) : [item];
    })
  : [];
const sourceFiles = [...walk(appRoot), ...walk(componentRoot), ...walk(configRoot)]
  .filter((file) => /\.(tsx?|jsx?)$/.test(file))
  .sort();
const pages = walk(appRoot).filter((file) => /[\\/]page\.tsx$/.test(file)).sort();
const routeHandlers = walk(appRoot).filter((file) => /[\\/]route\.ts$/.test(file)).sort();
const layouts = walk(appRoot).filter((file) => /[\\/]layout\.tsx$/.test(file)).sort();
const components = walk(componentRoot).filter((file) => /\.tsx$/.test(file)).sort();

function routeOf(file) {
  const route = slash(path.relative(appRoot, path.dirname(file)))
    .split("/")
    .filter((part) => part && !(part.startsWith("(") && part.endsWith(")")))
    .join("/");
  return route ? `/${route}` : "/";
}

const routeRows = pages.map((file) => ({ file, route: routeOf(file), source: fs.readFileSync(file, "utf8") }));
const routePatterns = routeRows.map(({ route }) => ({
  route,
  pattern: new RegExp(`^${route
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\\\[\\\.\\\.\\\.(.+?)\\\]/g, ".+")
    .replace(/\\\[(.+?)\\\]/g, "[^/]+")}/?$`),
}));

function category(route) {
  const plain = route.replace(/^\/\[locale\]/, "");
  if (/^\/(login|signup|join|auth)(\/|$)/.test(plain)) return "AUTH";
  if (/^\/my(\/|$)/.test(plain)) return "MY";
  if (/^\/(admin|admin-preview|admin-login-preview)(\/|$)/.test(plain)) return "ADMIN";
  if (/^\/(center|center-preview)(\/|$)/.test(plain)) return "CENTER/REGIONAL";
  if (/^\/academy(\/|$)/.test(plain)) return "ACADEMY";
  if (/^\/news(\/|$)/.test(plain)) return "NEWS";
  if (/^\/(market|market-maker)(\/|$)/.test(plain)) return "MARKETPLACE";
  if (/^\/(pro|projects)(\/|$)/.test(plain)) return "PROFESSIONAL";
  if (/^\/(organizations|organization|community|qna)(\/|$)/.test(plain)) return "PARTNER";
  if (/^\/(business|ai-sales|customer-maker|opportunity-maker)(\/|$)/.test(plain)) return "BUSINESS";
  return "PUBLIC";
}

function productStatus(source, route) {
  if (/coming soon|coming_soon|준비 중|아직 제공되지|연결 전/i.test(source)) return "COMING";
  if (/demo|preview|synthetic|mock|fixture/i.test(source) || route.includes("preview")) return "DEMO";
  if (/require(MemberSession|Admin)|createClient\(|supabase|\.rpc\(|server action|"use server"/i.test(source)) return "LIVE";
  return "MVP";
}

function designStatus(source) {
  const premiumSignals = [
    /Member(Page|Workspace)Shell/, /ServicePageShell/, /AuthPageShell/, /AdminShell/,
    /CenterAdminShell/, /PurposeSelector/, /CustomerMaker/, /interactive-button/,
    /rounded-\[var\(--radius-/, /text-text-(primary|secondary|muted)/,
  ].filter((pattern) => pattern.test(source)).length;
  const responsive = /(?:^|\s)(?:sm|md|lg|xl|2xl|min-|max-)\[?[^:\s]*\]?:|overflow-x-auto|min-w-0/.test(source);
  const oldSignals = [/bg-\[#(?:0f172a|111827|030712)/i, /shadow-2xl/, /rounded-3xl.*gradient/i]
    .filter((pattern) => pattern.test(source)).length;
  if (premiumSignals >= 2 && responsive) return "PREMIUM";
  if (premiumSignals >= 1 || responsive) return "PARTIAL";
  return oldSignals ? "LEGACY" : "LEGACY";
}

function responsiveStatus(source) {
  const small = /sm:|max-sm:|min-\[3[28]0px\]/.test(source);
  const medium = /md:|lg:|xl:/.test(source);
  const overflow = /overflow-x-auto|min-w-0|break-words/.test(source);
  return small && medium ? (overflow ? "STATIC-READY" : "STATIC-PARTIAL") : "UNVERIFIED";
}

function duplicateOf(route) {
  if (!route.startsWith("/[locale]")) return "—";
  const plain = route.replace(/^\/\[locale\]/, "") || "/";
  return routeRows.some((item) => item.route === plain) ? plain : "—";
}

const pageInventory = routeRows.map(({ file, route, source }) => ({
  route,
  category: category(route),
  status: productStatus(source, route),
  design: designStatus(source),
  responsive: responsiveStatus(source),
  duplicateOf: duplicateOf(route),
  placeholder: /placeholder|WorkspaceFeaturePlaceholder|준비 중/i.test(source),
  file: relative(file),
}));

function lineOf(sourceFile, position) {
  return sourceFile.getLineAndCharacterOfPosition(position).line + 1;
}

function prop(node, name) {
  return node.attributes.properties.find((item) => ts.isJsxAttribute(item) && item.name.text === name);
}

function propText(attribute, sourceFile) {
  if (!attribute?.initializer) return attribute ? "true" : "";
  if (ts.isStringLiteral(attribute.initializer)) return attribute.initializer.text;
  if (ts.isJsxExpression(attribute.initializer) && attribute.initializer.expression) {
    const expression = attribute.initializer.expression;
    return ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)
      ? expression.text
      : expression.getText(sourceFile);
  }
  return attribute.initializer.getText(sourceFile);
}

function labelOf(node, sourceFile) {
  const aria = propText(prop(node, "aria-label"), sourceFile);
  if (aria && !/[{?]/.test(aria)) return aria.trim();
  const text = node.getText(sourceFile)
    .replace(/<[^>]+>/g, " ")
    .replace(/\{[^}]+\}/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 100) || "dynamic label";
}

function actionType(tag, node, sourceFile) {
  const type = propText(prop(node, "type"), sourceFile);
  const aria = propText(prop(node, "aria-label"), sourceFile);
  const text = `${labelOf(node, sourceFile)} ${aria}`;
  if (/search|검색/i.test(text)) return "SEARCH";
  if (/filter|필터/i.test(text)) return "FILTER";
  if (/page|페이지|next|previous|이전|다음/i.test(text)) return "PAGINATION";
  if (/download|다운로드/i.test(text)) return "DOWNLOAD";
  if (/print|인쇄/i.test(text)) return "PRINT";
  if (/upload|업로드|파일 선택/i.test(text)) return "UPLOAD";
  if (/brain|command|명령/i.test(text)) return "BRAIN COMMAND";
  if (/tab/i.test(propText(prop(node, "role"), sourceFile)) || /Tab/.test(tag)) return "TAB";
  if (/modal|dialog/i.test(text)) return "MODAL";
  if (/drawer|menu|메뉴/i.test(text)) return "DRAWER";
  if (type === "submit") return "FORM SUBMIT";
  if (tag === "Link" || tag === "a") return "LINK/CTA";
  return tag === "button" || tag === "Button" ? "BUTTON" : "ACTION";
}

function surfaceOf(file, kind) {
  const value = slash(file).toLowerCase();
  if (value.includes("mobile-navigation") || value.includes("bottom-navigation")) return "MOBILE NAVIGATION";
  if (value.includes("header")) return "HEADER";
  if (value.includes("sidebar")) return "SIDEBAR";
  if (value.includes("dialog") || kind === "MODAL") return "MODAL/DRAWER";
  if (kind === "FORM SUBMIT" || /form|composer/.test(value)) return "FORM";
  if (["SEARCH", "FILTER", "PAGINATION", "DOWNLOAD", "PRINT", "UPLOAD", "BRAIN COMMAND", "TAB"].includes(kind)) return kind;
  if (kind === "NAVIGATION") return "NAVIGATION";
  return file.startsWith(appRoot) ? "PAGE" : "COMPONENT";
}

function hrefExists(href) {
  if (!href || /[`${}{]/.test(href)) return true;
  if (!/^(?:\/|#|https?:|mailto:|tel:)/.test(href)) return true;
  if (/^(https?:|mailto:|tel:|#)/.test(href)) return true;
  const pathname = href.split(/[?#]/)[0] || "/";
  return routePatterns.some(({ pattern }) => pattern.test(pathname)) || pathname.startsWith("/api/");
}

function classifyAction({ node, sourceFile, source, tag, href }) {
  const disabled = Boolean(prop(node, "disabled")) || /aria-disabled/.test(node.getText(sourceFile));
  const context = source.slice(Math.max(0, node.pos - 450), Math.min(source.length, node.end + 450));
  const explicitComing = /coming soon|coming_soon|준비 중|연결 전|미지원|비활성/i.test(context);
  const mock = /demo|preview|synthetic|mock|fixture/i.test(context);
  const handler = Boolean(prop(node, "onClick") || prop(node, "onSubmit") || prop(node, "onChange") || prop(node, "formAction"));
  const submit = propText(prop(node, "type"), sourceFile) === "submit";
  const spreadContract = node.attributes.properties.some((item) => ts.isJsxSpreadAttribute(item));
  let parent = node.parent;
  let formContract = false;
  while (parent) {
    if (ts.isJsxElement(parent) && parent.openingElement.tagName.getText(sourceFile) === "form") {
      formContract = Boolean(prop(parent.openingElement, "action") || prop(parent.openingElement, "onSubmit"));
      break;
    }
    parent = parent.parent;
  }
  if (explicitComing || disabled) return "COMING";
  if (mock && (handler || href)) return "MOCK";
  if ((tag === "Link" || tag === "a") && href && !hrefExists(href)) return "BROKEN";
  if ((tag === "Link" || tag === "a") && href) return "CONNECTED";
  if (tag === "summary") return "CONNECTED";
  if (tag === "select" && (handler || Boolean(prop(node, "name")))) return "CONNECTED";
  if (handler || submit || formContract || spreadContract) return "CONNECTED";
  if (productStatus(source, "") === "DEMO") return "MOCK";
  if (productStatus(source, "") === "COMING") return "COMING";
  return "MISSING";
}

const actions = [];
for (const file of sourceFiles) {
  const source = fs.readFileSync(file, "utf8");
  const sourceFile = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const visit = (node) => {
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const opening = ts.isJsxElement(node) ? node.openingElement : node;
      const tag = opening.tagName.getText(sourceFile);
      const role = propText(prop(opening, "role"), sourceFile);
      const clickableTag = ["button", "Button", "Link", "a", "select", "summary"].includes(tag)
        || role === "button" || Boolean(prop(opening, "onClick")) || Boolean(prop(opening, "onSubmit"));
      if (clickableTag) {
        const href = propText(prop(opening, "href"), sourceFile);
        const kind = actionType(tag, opening, sourceFile);
        const entry = {
          id: `jsx-${actions.length + 1}`,
          kind,
          surface: surfaceOf(file, kind),
          label: labelOf(opening, sourceFile),
          status: "MISSING",
          target: href || propText(prop(opening, "action"), sourceFile) || propText(prop(opening, "onClick"), sourceFile) || "—",
          route: file.startsWith(appRoot) ? routeOf(file) : "SHARED",
          source: relative(file),
          line: lineOf(sourceFile, opening.getStart(sourceFile)),
          evidence: "JSX source action",
        };
        entry.status = classifyAction({ node: opening, sourceFile, source, tag, href });
        actions.push(entry);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
}

// Expand declarative navigation. These are runtime actions even when one JSX template renders the array.
for (const file of walk(configRoot).filter((item) => /navigation\.ts$/.test(item))) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(/\{\s*id:\s*["']([^"']+)["'][\s\S]*?label:\s*["']([^"']+)["'][\s\S]*?href:\s*["']([^"']+)["'][\s\S]*?\}/g)) {
    const block = match[0];
    const href = match[3];
    const availability = /availability:\s*["']coming_soon["']/.test(block) ? "COMING" : hrefExists(href) ? "CONNECTED" : "BROKEN";
    actions.push({
      id: `config-${actions.length + 1}`,
      kind: "NAVIGATION",
      surface: "NAVIGATION",
      label: match[2],
      status: availability,
      target: href,
      route: "SHARED",
      source: relative(file),
      line: source.slice(0, match.index).split("\n").length,
      evidence: "Expanded declarative navigation item",
    });
  }
}

const actionCounts = Object.fromEntries(["CONNECTED", "MOCK", "COMING", "BROKEN", "MISSING"].map((status) => [status, actions.filter((item) => item.status === status).length]));
const actionKindCounts = Object.fromEntries([...new Set(actions.map((item) => item.kind))].sort().map((value) => [value, actions.filter((item) => item.kind === value).length]));
const surfaceCounts = Object.fromEntries([...new Set(actions.map((item) => item.surface))].sort().map((value) => [value, actions.filter((item) => item.surface === value).length]));
const statusCounts = Object.fromEntries(["COMING", "DEMO", "MVP", "LIVE"].map((status) => [status, pageInventory.filter((item) => item.status === status).length]));
const designCounts = Object.fromEntries(["LEGACY", "PARTIAL", "PREMIUM"].map((status) => [status, pageInventory.filter((item) => item.design === status).length]));
const categoryCounts = Object.fromEntries([...new Set(pageInventory.map((item) => item.category))].sort().map((value) => [value, pageInventory.filter((item) => item.category === value).length]));
const escapeCell = (value) => String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
const kstNow = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString();
const timestamp = kstNow.slice(0, 16).replaceAll("-", "").replace("T", "_").replace(":", "");
const ownerMaster = { PUBLIC: "01/02", AUTH: "03/04", MY: "03", BUSINESS: "08", PROFESSIONAL: "12", PARTNER: "27", MARKETPLACE: "17", ACADEMY: "14", NEWS: "18", ADMIN: "20", "CENTER/REGIONAL": "13" };
const userType = { PUBLIC: "PUBLIC", AUTH: "GUEST/MEMBER", MY: "MEMBER", BUSINESS: "BUSINESS", PROFESSIONAL: "PROFESSIONAL", PARTNER: "PARTNER", MARKETPLACE: "BUYER/SELLER", ACADEMY: "LEARNER/INSTRUCTOR", NEWS: "READER/REPORTER", ADMIN: "ADMIN", "CENTER/REGIONAL": "CENTER STAFF" };
const sourceFor = (source) => /supabase|\.rpc\(|\.from\(/i.test(source) ? "SUPABASE" : /fixture|synthetic|mock|preview/i.test(source) ? "LOCAL MOCK" : /catalog|config/i.test(source) ? "LOCAL CATALOG" : "STATIC/UNKNOWN";
const backendFor = (source) => /"use server"|\.rpc\(|\.from\(/i.test(source) ? "CONNECTED SOURCE" : /mock|fixture|synthetic|preview/i.test(source) ? "MOCK/NOT REMOTE" : "UNKNOWN";
const detailedPages = pageInventory.map((item) => {
  const source = routeRows.find((row) => row.route === item.route && relative(row.file) === item.file)?.source || "";
  const primary = actions.find((action) => action.route === item.route);
  return {
    ...item,
    ownerMaster: ownerMaster[item.category] || "UNKNOWN",
    userType: userType[item.category] || "UNKNOWN",
    dataSource: sourceFor(source),
    backendStatus: backendFor(source),
    primaryAction: primary ? `${primary.label} [${primary.status}]` : "UNKNOWN",
    knownIssue: item.design === "LEGACY" ? "Premium design migration pending" : item.responsive === "UNVERIFIED" ? "Rendered responsive evidence pending" : item.placeholder ? "Placeholder journey" : "None detected statically",
  };
});
const detailedActions = actions.map((item) => {
  const contract = premiumContractName(item.target);
  const highRisk = /payment|settlement|agreement|contract|결제|정산|계약/i.test(`${item.label} ${item.target}`);
  return {
    ...item,
    action: item.kind,
    handler: item.target === "—" ? "NONE" : item.target,
    apiContract: contract,
    currentStatus: item.status,
    expectedStatus: item.status === "BROKEN" || item.status === "MISSING" ? "COMING_OR_CONNECTED" : item.status,
    risk: highRisk ? "HIGH" : item.status === "COMING" ? "LOW" : "MEDIUM",
    recommendedFix: item.status === "BROKEN" || item.status === "MISSING" ? "Connect safely or mark COMING without fake success" : "No immediate static fix",
  };
});

function premiumContractName(target) {
  const names = ["saveBusinessProfile", "createLead", "runBusinessScan", "createOpportunity", "createCase", "generateProposal", "createAgreement", "createOrder", "requestPayment", "getSettlement", "runBrainCommand"];
  return names.find((name) => String(target).includes(name)) || "UNMAPPED/LOCAL";
}

const inventory = [
  "# Frontend Renewal Inventory",
  "",
  "> Static source inventory for MASTER FREEZE v1. LIVE means a page contains a real authenticated/data/action integration signal; it does not mean Production verified. Responsive results are source evidence and not a substitute for rendered viewport evidence.",
  "",
  "## Totals",
  "",
  `- Route/Page sources: **${pages.length}**`,
  `- Route handlers: **${routeHandlers.length}**`,
  `- Total page and route-handler sources: **${pages.length + routeHandlers.length}**`,
  `- Layouts: **${layouts.length}**`,
  `- Components: **${components.length}**`,
  `- Product status: ${JSON.stringify(statusCounts)}`,
  `- Design status: ${JSON.stringify(designCounts)}`,
  `- Categories: ${JSON.stringify(categoryCounts)}`,
  `- Responsive: ${JSON.stringify(Object.fromEntries(["STATIC-READY", "STATIC-PARTIAL", "UNVERIFIED"].map((value) => [value, pageInventory.filter((item) => item.responsive === value).length])))}`,
  `- Locale/plain duplicate candidates: **${pageInventory.filter((item) => item.duplicateOf !== "—").length}**`,
  `- Placeholder-bearing pages: **${pageInventory.filter((item) => item.placeholder).length}**`,
  "",
  "## Page matrix",
  "",
  "| Route | Category | Product | Design | Responsive | Duplicate | Placeholder | Source |",
  "|---|---|---|---|---|---|---:|---|",
  ...pageInventory.map((item) => `| \`${item.route}\` | ${item.category} | ${item.status} | ${item.design} | ${item.responsive} | \`${item.duplicateOf}\` | ${item.placeholder ? "YES" : "NO"} | \`${item.file}\` |`),
  "",
  "## Layout inventory",
  "",
  ...layouts.map((file) => `- \`${relative(file)}\``),
  "",
  "## Component inventory",
  "",
  ...components.map((file) => `- \`${relative(file)}\``),
  "",
  "## Classification rules",
  "",
  "- COMING: explicit unavailable, disabled, connection-pending, or coming-soon language.",
  "- DEMO: explicit demo, preview, mock, synthetic, or fixture boundary.",
  "- LIVE: authenticated session, Supabase/RPC, or server-action integration signal; environment status remains separately unverified.",
  "- MVP: implemented source UI without the above Coming, Demo, or Live evidence.",
  "- PREMIUM: shared Premium shell/token signals plus responsive source handling; PARTIAL has one side; LEGACY lacks both.",
  "",
].join("\n");

const clickReport = [
  "# Global Click Audit",
  "",
  "> Static AST audit of clickable JSX plus expanded navigation configuration. Counts are source-defined actions, not browser click executions. Dynamic data can render multiple runtime instances from one source action.",
  "",
  "## Totals",
  "",
  `- Clickable actions: **${actions.length}**`,
  ...Object.entries(actionCounts).map(([key, value]) => `- ${key}: **${value}**`),
  `- Action types: ${JSON.stringify(actionKindCounts)}`,
  `- Surfaces: ${JSON.stringify(surfaceCounts)}`,
  "",
  "## Interpretation",
  "",
  "- CONNECTED has a route, external target, submit contract, or event handler.",
  "- MOCK is interactive but explicitly bounded as demo/preview/mock/synthetic.",
  "- COMING is explicitly unavailable or disabled and must not report success.",
  "- BROKEN points at an internal literal route that does not exist.",
  "- MISSING is a clickable control with no detectable target, handler, or submit contract.",
  "",
  "## Action matrix",
  "",
  "| ID | Surface | Type | Label | Status | Target/handler | Route | Source | Evidence |",
  "|---|---|---|---|---|---|---|---|---|",
  ...actions.map((item) => `| ${item.id} | ${item.surface} | ${item.kind} | ${escapeCell(item.label)} | ${item.status} | \`${escapeCell(item.target)}\` | \`${item.route}\` | \`${item.source}:${item.line}\` | ${item.evidence} |`),
  "",
  "## Dead-action gate",
  "",
  actionCounts.BROKEN + actionCounts.MISSING === 0
    ? "PASS — no statically detectable broken or missing action remains."
    : `FAIL — ${actionCounts.BROKEN} broken and ${actionCounts.MISSING} missing actions require repair or an explicit Coming/Mock boundary.`,
  "",
].join("\n");

fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(inventoryPath, `${inventory}\n`);
fs.writeFileSync(clickReportPath, `${clickReport}\n`);
fs.writeFileSync(matrixPath, `${JSON.stringify({
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  baseline: { branch: "fix/news-reporter-identity", head: "c42e3d2", master: "PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1" },
  scope: { pages: pages.length, layouts: layouts.length, components: components.length },
  counts: actionCounts,
  actionKindCounts,
  surfaceCounts,
  actions,
}, null, 2)}\n`);

const timedInventoryPath = path.join(reportDir, `FRONTEND_RENEWAL_INVENTORY_${timestamp}.md`);
const timedInventoryJsonPath = path.join(reportDir, `FRONTEND_RENEWAL_INVENTORY_${timestamp}.json`);
const timedClickPath = path.join(reportDir, `GLOBAL_CLICK_AUDIT_${timestamp}.md`);
const timedClickJsonPath = path.join(reportDir, `CLICK_AUDIT_MATRIX_${timestamp}.json`);
const detailedInventoryReport = [
  `# Frontend Renewal Inventory — ${timestamp} KST`, "",
  "> Static source evidence. UNKNOWN is retained where code does not establish runtime or Production state. Responsive source signals do not equal rendered multi-viewport proof.", "",
  "## Totals", "",
  `- Page routes: **${pages.length}**`, `- Route handlers: **${routeHandlers.length}**`, `- Total route/page sources: **${pages.length + routeHandlers.length}**`,
  `- Design: ${JSON.stringify(designCounts)}`, `- Function: ${JSON.stringify({ ...statusCounts, UNKNOWN: 0 })}`,
  `- Duplicate candidates: **${pageInventory.filter((item) => item.duplicateOf !== "—").length}**`, `- Placeholder candidates: **${pageInventory.filter((item) => item.placeholder).length}**`,
  `- Broken action candidates: **${actionCounts.BROKEN}**`, "",
  "## Route/page evidence", "",
  "| Route | Page | Owner MASTER | User | Design | Function | Responsive | Data source | Backend | Primary action | Known issue |", "|---|---|---|---|---|---|---|---|---|---|---|",
  ...detailedPages.map((item) => `| \`${item.route}\` | \`${item.file}\` | ${item.ownerMaster} | ${item.userType} | ${item.design} | ${item.status} | ${item.responsive} | ${item.dataSource} | ${item.backendStatus} | ${escapeCell(item.primaryAction)} | ${escapeCell(item.knownIssue)} |`),
  "", "## Route handlers", "", ...routeHandlers.map((file) => `- \`${relative(file)}\``), "",
].join("\n");
const detailedClickReport = [
  `# Global Click Audit — ${timestamp} KST`, "", "> Static AST evidence plus expanded declarative navigation. Runtime provider execution was not attempted.", "",
  "## Totals", "", `- Actions: **${actions.length}**`, ...Object.entries({ ...actionCounts, UNKNOWN: 0 }).map(([key, value]) => `- ${key}: **${value}**`), "",
  "## Matrix", "", "| Page | Element | Label | Action | Target | Handler | API/Contract | Current | Expected | Risk | Recommended fix |", "|---|---|---|---|---|---|---|---|---|---|---|",
  ...detailedActions.map((item) => `| \`${item.route}\` | ${item.surface}/${item.kind} | ${escapeCell(item.label)} | ${item.action} | \`${escapeCell(item.target)}\` | \`${escapeCell(item.handler)}\` | ${item.apiContract} | ${item.currentStatus} | ${item.expectedStatus} | ${item.risk} | ${item.recommendedFix} |`), "",
].join("\n");
fs.writeFileSync(timedInventoryPath, `${detailedInventoryReport}\n`);
fs.writeFileSync(timedInventoryJsonPath, `${JSON.stringify({ generatedAtKst: `${kstNow.slice(0, 19)}+09:00`, counts: { pages: pages.length, routeHandlers: routeHandlers.length, total: pages.length + routeHandlers.length, design: designCounts, function: { ...statusCounts, UNKNOWN: 0 } }, pages: detailedPages, routeHandlers: routeHandlers.map(relative) }, null, 2)}\n`);
fs.writeFileSync(timedClickPath, `${detailedClickReport}\n`);
fs.writeFileSync(timedClickJsonPath, `${JSON.stringify({ generatedAtKst: `${kstNow.slice(0, 19)}+09:00`, counts: { ...actionCounts, UNKNOWN: 0 }, actions: detailedActions }, null, 2)}\n`);

console.log(JSON.stringify({
  pages: pages.length,
  routeHandlers: routeHandlers.length,
  layouts: layouts.length,
  components: components.length,
  statusCounts,
  designCounts,
  categoryCounts,
  actions: actions.length,
  actionCounts,
  outputs: [relative(inventoryPath), relative(clickReportPath), relative(matrixPath), relative(timedInventoryPath), relative(timedInventoryJsonPath), relative(timedClickPath), relative(timedClickJsonPath)],
}, null, 2));
