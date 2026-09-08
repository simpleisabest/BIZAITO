import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const standard = fs.readFileSync("docs/project-reference/BIZAITO_FRONTEND_FIRST_AUTOMATION_STANDARD.md", "utf8");
const audit = fs.readFileSync("docs/reports/FRONTEND_ROUTE_AUDIT_20260902.md", "utf8");

test("frontend readiness precedes automation connection", () => {
  assert.match(standard, /Frontend route and IA contract/);
  assert.match(standard, /AUTOMATION CONNECTION = DEFERRED/);
  for (const viewport of ["Desktop", "Tablet", "390 px", "320 px"]) assert.match(standard, new RegExp(viewport));
});

test("one UX exposes goal through next action", () => {
  assert.match(standard, /GOAL → INPUT → PREVIEW → APPROVE → RUN → RESULT → NEXT ACTION/);
  assert.match(standard, /Internal Agent names and orchestration are hidden/);
  assert.match(standard, /SIMPLE FRONT\. POWERFUL BACK\./);
});

test("automation levels preserve approval boundaries", () => {
  assert.match(standard, /Level 1 — AUTO/);
  assert.match(standard, /Level 2 — REVIEW & EXECUTE/);
  assert.match(standard, /Level 3 — EXPLICIT APPROVAL/);
  for (const boundary of ["Payment", "Settlement", "Revenue Distribution", "Remote DB", "Production"]) assert.match(standard, new RegExp(boundary));
});

test("status is visible and completion requires evidence", () => {
  for (const status of ["준비 중", "초안 생성 완료", "검토 필요", "예약됨", "실행 중", "완료", "실패", "다시 시도"]) assert.match(standard, new RegExp(status));
  assert.match(standard, /authoritative success evidence/);
  assert.match(standard, /Silent Failure is prohibited/);
});

test("current route audit numbers are evidence-backed", () => {
  for (const evidence of ["102 actual", "19 Complete", "64 Partial", "19 Skeleton", "21 explicit", "47% weighted"]) assert.match(standard, new RegExp(evidence));
  assert.match(audit, /Actual page source files audited: \*\*102\*\*/);
  assert.match(audit, /Weighted frontend source completion: \*\*47%\*\*/);
});

test("standard remains architecture-only and reports missing IA reference", () => {
  assert.match(standard, /MASS IMPLEMENTATION: DEFERRED UNTIL FRONTEND READY/);
  assert.match(standard, /not present at this audit point/);
  assert.match(standard, /REMOTE DB: UNCHANGED/);
  assert.match(standard, /PRODUCTION: UNTOUCHED/);
});
