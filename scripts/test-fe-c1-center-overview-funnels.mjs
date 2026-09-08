import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Overview keeps page-entry authorization before its loader and presentation", async () => {
  const page = await read("src/app/[locale]/center/admin/page.tsx");
  const gate = page.indexOf("await requireCenterAdminRoute(locale)");
  assert.ok(gate > 0);
  assert.ok(gate < page.indexOf("await getCenterAdminModel()"));
  assert.ok(gate < page.indexOf("return <CenterAdminDashboard"));
});

test("Funnels keeps page-entry authorization before presentation", async () => {
  const page = await read("src/app/[locale]/center/admin/funnels/page.tsx");
  assert.ok(page.indexOf("await requireCenterAdminRoute(locale)") < page.indexOf("return <CenterFunnelsPresentation"));
  assert.doesNotMatch(page, /supabase|\.from\(|\.rpc\(|insert\(|update\(|delete\(/i);
});

test("Overview distinguishes unavailable operational DATA from zero", async () => {
  const source = await read("src/components/center/center-admin-dashboard.tsx");
  assert.match(source, /DATA UNAVAILABLE/);
  assert.match(source, /NOT CONNECTED/);
  assert.match(source, /최근 활동은 0이 아닙니다/);
  assert.doesNotMatch(source, /SYNTHETIC|PREVIEW VALUE|toLocaleString|model\.metrics/);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
  assert.match(source, /회원 운영 확인/);
  assert.match(source, /min-h-12/);
  assert.match(source, /focus-visible:outline-4/);
});

test("Funnels uses a mobile-first stage stack without wide-table scrolling or fake conversion values", async () => {
  const source = await read("src/components/center/center-funnels-presentation.tsx");
  for (const label of ["유입", "Lead", "신청", "가입", "전환", "핵심 지표", "다음 확인"]) assert.match(source, new RegExp(label));
  assert.match(source, /DATA UNAVAILABLE/);
  assert.match(source, /NOT CONNECTED/);
  assert.match(source, /표시하지 않음/);
  assert.match(source, /수치는 0이 아닙니다/);
  assert.doesNotMatch(source, /<table|min-w-\[760px\]|overflow-x-auto|전환율["']/);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
  assert.equal((source.match(/<button/g) ?? []).length, 0);
});

test("both presentations preserve Consultant and official DATA terminology", async () => {
  const overview = await read("src/components/center/center-admin-dashboard.tsx");
  const funnels = await read("src/components/center/center-funnels-presentation.tsx");
  assert.match(overview, /Consultant/);
  assert.doesNotMatch(`${overview}\n${funnels}`, /Instructor|강사/);
  assert.doesNotMatch(`${overview}\n${funnels}`, /\bData\b/);
});

test("test-only harnesses do not import production authorization or loaders", async () => {
  for (const path of ["src/app/center-preview/admin/page.tsx", "src/app/center-preview/admin/funnels/page.tsx"]) {
    const source = await read(path);
    assert.match(source, /TEST-ONLY PRESENTATION/);
    assert.doesNotMatch(source, /requireCenterAdminRoute|getCenterAdminModel|createClient|supabase|\.rpc\(/);
  }
});
