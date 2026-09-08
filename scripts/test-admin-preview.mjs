import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("preview routes are development-only and clearly labeled", async () => {
  const layout = await read("src/app/admin-preview/layout.tsx");
  assert.match(layout, /process\.env\.NODE_ENV !== "development"/);
  assert.match(layout, /notFound\(\)/);
  assert.match(layout, /로컬 UI 미리보기 · 데모 데이터/);
  assert.match(layout, /로컬 미리보기 · 데이터베이스 미연결/);
});

test("preview request bypasses Supabase session work without weakening other routes", async () => {
  const proxy = await read("src/proxy.ts");
  assert.match(proxy, /requestHeaders\.delete\("x-bizaito-local-admin-preview"\)/);
  assert.match(proxy, /"\/admin-preview"/);
  assert.match(proxy, /process\.env\.NODE_ENV !== "development"/);
  assert.match(proxy, /status:\s*404/);
  assert.match(proxy, /X-Robots-Tag/);
  assert.match(proxy, /NextResponse\.next\(\{ request: \{ headers: requestHeaders \} \}\)/);
  assert.match(proxy, /return updateSession\(request\)/);
});

test("root member lookup is skipped only for the proxy-issued preview marker", async () => {
  const rootLayout = await read("src/app/layout.tsx");
  assert.match(rootLayout, /get\("x-bizaito-local-admin-preview"\) === "1"/);
  assert.match(rootLayout, /isLocalAdminPreview\s*\?\s*\{ status: "unauthenticated" as const \}/s);
  assert.match(rootLayout, /getCurrentMemberAccess\(\)/);
});

test("preview presentation imports no Supabase or authorization helper", async () => {
  const files = await Promise.all([
    read("src/app/admin-preview/layout.tsx"),
    read("src/app/admin-preview/page.tsx"),
    read("src/app/admin-preview/campaigns/page.tsx"),
  ]);
  const source = files.join("\n");
  assert.doesNotMatch(source, /supabase|requireAdminAccess|requirePermission|service[_-]?role/i);
});

test("preview page exposes one semantic page heading", async () => {
  const page = await read("src/app/admin-preview/page.tsx");
  assert.match(page, /AdminDashboardPresentation/);
});

test("existing admin guards remain intact", async () => {
  const [layout, campaigns] = await Promise.all([
    read("src/app/admin/layout.tsx"),
    read("src/app/admin/campaigns/page.tsx"),
  ]);
  assert.match(layout, /await requireAdminShellAccess\(\)/);
  assert.match(campaigns, /await requirePermission\("data\.read"\)/);
});

test("preview navigation stays inside the preview route", async () => {
  const [shell, sidebar, header] = await Promise.all([
    read("src/components/admin/admin-shell.tsx"),
    read("src/components/admin/admin-sidebar.tsx"),
    read("src/components/admin/admin-header.tsx"),
  ]);
  assert.match(shell, /routeBase = "\/admin"/);
  assert.match(sidebar, /replace\(\/\^\\\/admin\//);
  assert.match(header, /replace\(\/\^\\\/admin\//);
});

test("dashboard presents Korean demo business intelligence with responsive fallbacks", async () => {
  const files = await Promise.all([
    read("src/app/admin/page.tsx"),
    read("src/components/admin/admin-executive-brief.tsx"),
    read("src/components/admin/admin-center-overview.tsx"),
    read("src/components/admin/admin-growth-pipeline.tsx"),
    read("src/components/admin/admin-ai-agent.tsx"),
    read("src/components/admin/admin-business-performance.tsx"),
    read("src/components/admin/admin-ai-action-summary.tsx"),
    read("src/components/admin/admin-system-health.tsx"),
  ]);
  const source = files.join("\n");
  for (const label of ["AI 경영 브리핑", "핵심 KPI", "BIZAITO 센터 성과지수", "본사 AI 에이전트", "성장 파이프라인", "사업 성과", "AI 업무 요약", "시스템 상태"]) {
    assert.match(source, new RegExp(label));
  }
  assert.match(source, /데모 데이터/);
  assert.match(source, /grid-cols-1/);
  assert.match(source, /sm:grid-cols-2/);
  assert.match(source, /break-keep/);
  assert.match(source, /aria-label="데모 센터 성과 순위"/);
});

test("M&A preview is architecture-only and exposes no export or sharing action", async () => {
  const [page, navigation, architecture] = await Promise.all([
    read("src/app/admin-preview/due-diligence/page.tsx"),
    read("src/config/admin/navigation.ts"),
    read("docs/admin/MNA_DUE_DILIGENCE_ARCHITECTURE.md"),
  ]);
  assert.match(page, /M&amp;A 실사 대응 센터/);
  assert.match(page, /외부 공유 비활성/);
  assert.match(page, /실제 기업가치, 재무 사실, 개인정보/);
  assert.doesNotMatch(page, /supabase|service[_-]?role|requireAdminAccess|requirePermission/i);
  assert.doesNotMatch(page, /download|exportData|shareData|fetch\(/i);
  assert.match(navigation, /M&A 실사/);
  assert.match(navigation, /availability: "coming_soon"/);
  assert.match(architecture, /dataroom\.export/);
  assert.match(architecture, /재인증 \+ 명시적 permission \+ 승인 workflow/);
});
