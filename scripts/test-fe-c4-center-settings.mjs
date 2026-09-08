import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const routePath = "src/app/[locale]/center/admin/settings/page.tsx";
const presentationPath = "src/components/center/center-settings-presentation.tsx";
const harnessPath = "src/app/center-preview/admin/settings/page.tsx";

test("Settings keeps page-entry authorization before protected loader and presentation", async () => {
  const route = await read(routePath);
  const gate = route.indexOf("await requireCenterAdminRoute(locale)");
  const loader = route.indexOf("await getCenterAdminModel()");
  const presentation = route.indexOf("return <CenterSettingsPresentation");
  assert.ok(gate >= 0 && loader > gate && presentation > loader);
  assert.doesNotMatch(route, /createClient|supabase|\.rpc\(|\.from\(|insert\(|update\(|delete\(|use server/i);
});

test("Settings separates readable Center context from unavailable settings", async () => {
  const source = await read(presentationPath);
  for (const marker of ["VERIFIED CENTER CONTEXT", "READ ONLY", "DATA UNAVAILABLE", "NOT CONNECTED", "BACKEND REQUIRED"]) assert.match(source, new RegExp(marker));
  assert.match(source, /빈 값이나 기본값이 아닙니다/);
  assert.doesNotMatch(source, /미등록|비공개|추천 코드/);
});

test("Center loader preserves unavailable region and manager instead of inventing defaults", async () => {
  const loader = await read("src/lib/center/admin-data.ts");
  const shell = await read("src/components/center/center-admin-shell.tsx");
  assert.match(loader, /region: center\.region/);
  assert.match(loader, /manager: profile\?\.display_name \?\? null/);
  assert.doesNotMatch(loader, /region: center\.region \?\? "미등록"|manager: profile\?\.display_name \?\? "센터장"/);
  assert.match(shell, /region \?\? "DATA UNAVAILABLE"/);
  assert.match(shell, /manager \?\? "관리자 정보 미연결"/);
});

test("Settings has no fake save, toggle, mutation, or reauthentication execution", async () => {
  const source = await read(presentationPath);
  for (const marker of ["ACTION UNAVAILABLE", "REAUTH REQUIRED", "SAVE 0", "MUTATION 0"]) assert.match(source, new RegExp(marker));
  assert.match(source, /<button type="button" disabled/);
  assert.doesNotMatch(source, /<form|type="submit"|onSubmit|onClick|server action|\.rpc\(|\.from\(|update\(/i);
});

test("Settings protects sensitive categories and exposes one safe primary action", async () => {
  const source = await read(presentationPath);
  for (const marker of ["email", "phone", "address", "사업자등록정보", "결제·세금정보", "private identifier", "secret", "configuration value"]) assert.match(source, new RegExp(marker, "i"));
  assert.match(source, /href={`\/\$\{locale\}\/center\/admin`}/);
  assert.equal((source.match(/<Link /g) ?? []).length, 1);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
});

test("Settings uses mobile-safe wrapping instead of a compressed desktop table", async () => {
  const source = await read(presentationPath);
  assert.match(source, /\[overflow-wrap:anywhere\]/);
  assert.match(source, /sm:grid-cols-2/);
  assert.doesNotMatch(source, /<table|min-w-\[760px\]|overflow-x-auto/);
});

test("test-only harness contains no production authority, loader, mutation, or sensitive fixture", async () => {
  const source = await read(harnessPath);
  assert.match(source, /TEST-ONLY PRESENTATION/);
  assert.match(source, /실제 Center DATA 또는 민감정보 fixture를 만들지 않습니다/);
  assert.doesNotMatch(source, /requireCenterAdminRoute|getCenterAdminModel|createClient|supabase|\.rpc\(|\.from\(|insert\(|update\(|delete\(|@.*\.(com|net|org)|\d{2,3}-\d{3,4}-\d{4}/i);
});
