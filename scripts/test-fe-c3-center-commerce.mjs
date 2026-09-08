import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");
const routes = [["sales", "sales"], ["financial", "financial"], ["settlements", "settlements"]];

test("all Commerce routes keep FE-C0 authorization before presentation", async () => {
  for (const [name, path] of routes) { const source = await read(`src/app/[locale]/center/admin/${path}/page.tsx`); const gate=source.indexOf("await requireCenterAdminRoute(locale)"); const view=source.indexOf(`<CenterCommercePresentation kind="${name}"`); assert.ok(gate >= 0 && view > gate, name); assert.doesNotMatch(source, /createClient|supabase|\.rpc\(|\.from\(|insert\(|update\(|delete\(|use server/i); }
});

test("Sales, Financial, and Settlements retain separate purposes", async () => {
  const source = await read("src/components/center/center-commerce-presentation.tsx");
  for (const marker of ["주문·매출 연결 상태", "금융·수익 정책 경계", "정산·지급 연결 상태", "정책 provenance", "지급 실행"]) assert.match(source, new RegExp(marker));
});

test("Commerce distinguishes unavailable DATA from zero and success", async () => {
  const source = await read("src/components/center/center-commerce-presentation.tsx");
  for (const marker of ["DATA UNAVAILABLE", "NOT CONNECTED", "READ ONLY", "ACTION UNAVAILABLE", "0이라는 의미가 아닙니다", "0원이라는 의미가 아닙니다"]) assert.match(source, new RegExp(marker));
  assert.doesNotMatch(source, /₩\s?0|PAID|SETTLED|SUCCESS|APPROVED →|예상수익|\d+(\.\d+)?%/);
});

test("Commerce has no transaction, mutation, payout, or active fake execution", async () => {
  const source = await read("src/components/center/center-commerce-presentation.tsx");
  assert.match(source, /<button type="button" disabled/);
  assert.doesNotMatch(source, /<form|type="submit"|onClick|onSubmit|fetch\(|\.rpc\(|\.from\(|PaymentIntent|createPayout|executePayout/i);
});

test("Commerce is mobile-first and uses one safe navigation per route", async () => {
  const source = await read("src/components/center/center-commerce-presentation.tsx");
  assert.match(source, /sm:grid-cols-2 xl:grid-cols-4/);
  assert.match(source, /\[overflow-wrap:anywhere\]/);
  assert.doesNotMatch(source, /<table|min-w-\[760px\]|overflow-x-auto/);
  assert.equal((source.match(/<Link /g) ?? []).length, 1);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
});

test("test-only harnesses include no authority, provider, or financial fixture", async () => {
  for (const [name, path] of routes) { const source=await read(`src/app/center-preview/admin/${path}/page.tsx`); assert.match(source, /TEST-ONLY PRESENTATION/); assert.match(source, new RegExp(`kind="${name}"`)); assert.doesNotMatch(source, /requireCenterAdminRoute|getCenterAdminModel|createClient|supabase|\.rpc\(|\.from\(|\b[1-9]\d*(\.\d+)?%|₩|@.*\.(com|net|org)|\d{2,3}-\d{3,4}-\d{4}/i); }
});
