import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

const pages = [
  ["members", "src/app/[locale]/center/admin/members/page.tsx"],
  ["consultants", "src/app/[locale]/center/admin/instructors/page.tsx"],
];

test("both People pages keep FE-C0 authorization before presentation", async () => {
  for (const [name, path] of pages) {
    const source = await read(path);
    assert.ok(source.indexOf("await requireCenterAdminRoute(locale)") < source.indexOf("return <CenterPeoplePresentation"), name);
    assert.doesNotMatch(source, /createClient|supabase|\.from\(|\.rpc\(|insert\(|update\(|delete\(|use server/i, name);
  }
});

test("Members and Consultants expose distinct purpose contracts", async () => {
  const source = await read("src/components/center/center-people-presentation.tsx");
  assert.match(source, /센터에 귀속된 회원의 관계와 상태/);
  assert.match(source, /센터에서 활동하는 Consultant의 전문역량과 운영 상태/);
  for (const label of ["관계 상태", "가입·귀속", "이용 상태", "최근 활동", "소속 상태", "전문영역", "활동 상태", "배정 상태"]) assert.match(source, new RegExp(label));
});

test("People DATA is unavailable rather than represented as zero or synthetic people", async () => {
  const source = await read("src/components/center/center-people-presentation.tsx");
  for (const state of ["DATA UNAVAILABLE", "NOT CONNECTED", "READ ONLY", "ACTION UNAVAILABLE"]) assert.match(source, new RegExp(state));
  assert.match(source, /0명이라는 의미가 아닙니다/);
  assert.match(source, /사람 레코드는 만들지 않습니다/);
  assert.doesNotMatch(source, /SYNTHETIC|PREVIEW VALUE|model\.metrics|toLocaleString/);
});

test("People presentation removes wide tables and makes unavailable search explicit", async () => {
  const source = await read("src/components/center/center-people-presentation.tsx");
  assert.doesNotMatch(source, /<table|min-w-\[760px\]|overflow-x-auto/);
  assert.match(source, /grid gap-3 sm:grid-cols-2 xl:grid-cols-4/);
  assert.match(source, /disabled/);
  assert.match(source, /검색 기능 연결 전/);
  assert.match(source, /aria-describedby/);
  assert.match(source, /min-h-12/);
  assert.equal((source.match(/<h1/g) ?? []).length, 1);
});

test("user presentation keeps Consultant terminology and contains no person fixture", async () => {
  const source = await read("src/components/center/center-people-presentation.tsx");
  assert.match(source, /Consultant/);
  assert.doesNotMatch(source, /Instructor|강사/);
  assert.doesNotMatch(source, /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|01[016789]-?\d{3,4}-?\d{4}|[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i);
});

test("test-only People harnesses contain no production authority or personal fixture", async () => {
  for (const path of ["src/app/center-preview/admin/members/page.tsx", "src/app/center-preview/admin/instructors/page.tsx"]) {
    const source = await read(path);
    assert.match(source, /TEST-ONLY PRESENTATION/);
    assert.doesNotMatch(source, /requireCenterAdminRoute|getCenterAdminModel|createClient|supabase|\.rpc\(|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|01[016789]-?\d/i);
  }
});
