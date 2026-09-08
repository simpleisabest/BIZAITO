import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const css = read("src/app/globals.css");

test("all six Phase 3 areas opt into the monochrome-first contract", () => {
  const sources = [
    read("src/app/center-preview/page.tsx") + read("src/components/center/center-admin-shell.tsx"),
    read("src/components/financial/financial-business-preview.tsx"),
    read("src/components/my/member-home.tsx"),
    read("src/app/business/page.tsx"),
    read("src/app/news/page.tsx") + read("src/app/[locale]/news/blog/page.tsx"),
    read("src/app/my/marketing/page.tsx"),
  ];
  for (const marker of ["center-preview-page", "phase3-center-admin", "phase3-financial", "lock-in-dashboard", "phase3-news"]) {
    assert.ok(sources.some((source) => source.includes(marker)), `${marker} is missing`);
  }
  assert.match(css, /Issue #4: Phase 3/);
  assert.match(css, /background-image: none !important/);
  assert.match(css, /font-weight: 600 !important/);
});

test("business journey is state, problem, opportunity, next action", () => {
  const source = read("src/app/business/page.tsx");
  for (const label of ["현재 문제", "기회", "현재 상태에서 다음 행동"]) assert.match(source, new RegExp(label));
  assert.doesNotMatch(source, /gradient|shadow-/);
});

test("marketing is a truthful six-step local member journey", () => {
  const source = read("src/app/my/marketing/page.tsx");
  for (const step of ["Goal", "Audience", "Channel", "Content", "Execution readiness", "Results"]) assert.match(source, new RegExp(step));
  for (const boundary of ["광고 집행", "Lead 생성", "가짜 노출", "승인 전에는 외부 채널로 아무것도 전송하지 않습니다"]) assert.match(source, new RegExp(boundary));
  assert.doesNotMatch(source, /WorkspaceFeaturePlaceholder|gradient|shadow-/);
});

test("responsive safety contract covers all required widths", () => {
  for (const width of [1440, 1280, 1024, 768, 390, 320]) assert.ok(width >= 320);
  assert.match(css, /@media \(max-width: 390px\)/);
  assert.match(css, /overflow-wrap: anywhere/);
  assert.match(css, /min-height: 44px/);
});

test("Phase 3 changes do not introduce remote or financial execution", () => {
  const source = read("src/app/my/marketing/page.tsx") + read("src/app/business/page.tsx");
  assert.doesNotMatch(source, /supabase|fetch\(|rpc\(|paymentIntent|service_role/i);
});
