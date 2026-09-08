import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const page = fs.readFileSync("src/app/business/page.tsx", "utf8");
const capabilities = fs.readFileSync("src/config/capabilities.ts", "utf8");

test("business hub exposes the requested journey without false results", () => {
  for (const label of ["사업 DATA 살펴보기", "Business Score", "Business Builder", "프로젝트 기회"]) assert.match(page, new RegExp(label));
  for (const status of ["ACTIVE", "COMING SOON", "PREVIEW"]) assert.match(page, new RegExp(status));
  assert.match(page, /실제 사업 점수/);
  assert.match(page, /Passport 발급/);
});

test("business hub only links to existing safe next steps", () => {
  for (const route of ["/data", "/tools", "/my/business", "/projects", "/help"]) assert.match(page, new RegExp(`href: ?[\"']${route}|href=[\"']${route}`));
  assert.doesNotMatch(page, /fetch\(|supabase|server action|결제 실행/i);
});

test("business score discovery enters the honest business hub", () => {
  assert.match(capabilities, /id:"business_score"[^\n]+route:"\/business"/);
  assert.match(capabilities, /availability:"coming_soon"/);
});
