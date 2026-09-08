import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const component = fs.readFileSync("src/components/marketplace/revenue-calculator.tsx", "utf8");
const page = fs.readFileSync("src/app/admin-preview/revenue-calculator/page.tsx", "utf8");

test("calculator delegates financial math to the tested revenue engine", () => {
  assert.match(component, /calculateRevenueSnapshot/);
  assert.doesNotMatch(component, /fetch\(|supabase|server action/i);
});

test("subscription is explicitly excluded from content revenue split", () => {
  assert.match(component, /productType !== "SUBSCRIPTION"/);
  assert.match(component, /구독료는 콘텐츠 수익분배에서 제외/);
});

test("preview is visibly synthetic and non-executable", () => {
  assert.match(component, /SYNTHETIC · 지급 없음/);
  assert.match(component, /실제 주문·결제·정산과 연결되지 않는/);
  assert.match(page, /READ ONLY/);
  assert.doesNotMatch(`${component}\n${page}`, /결제하기|지급 실행/);
});

test("form controls and result regions carry accessible labels", () => {
  assert.match(component, /aria-labelledby="revenue-calculator-title"/);
  assert.match(component, /aria-live="polite"/);
  assert.match(component, /role="alert"/);
  assert.match(page, /aria-label="현재 위치"/);
});

test("shared admin header does not compete with the page h1", () => {
  const header = fs.readFileSync("src/components/admin/admin-header.tsx", "utf8");
  assert.doesNotMatch(header, /<h1/);
  assert.match(header, /\/admin\/revenue-calculator/);
});
