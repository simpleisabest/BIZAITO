import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Public Home renders only the Question-First primary surface", async () => {
  const [home, shell] = await Promise.all([read("src/app/page.tsx"), read("src/components/layout/route-aware-shell.tsx")]);
  assert.match(home, /QuestionFirstHome/);
  for (const legacy of ["LeadMagnet", "CommunityPreview", "SellerOs", "ValueLadder", "PromotionSlot"]) assert.doesNotMatch(home, new RegExp(legacy));
  assert.match(shell, /!isQuestionFirstHome && search/);
  assert.match(shell, /!isQuestionFirstHome && footer/);
  assert.match(shell, /!isQuestionFirstHome && !isPhase3ContentRoute && assistant/);
});

test("Member shell is neutral, mobile-drawer based, and keeps quiet launcher/profile utilities", async () => {
  const shell = await read("src/components/my/member-workspace-shell.tsx");
  assert.match(shell, /SmartLauncher/);
  assert.match(shell, /MemberProfileMenu/);
  assert.match(shell, /-translate-x-full/);
  assert.match(shell, /hidden size-11 place-items-center/);
  assert.match(shell, /bg-neutral-100 font-semibold text-neutral-950/);
  assert.doesNotMatch(shell, /linear-gradient|#315dff|#7a42e8/);
});

test("Center shell exposes the approved operating navigation without colored navigation decoration", async () => {
  const shell = await read("src/components/center/center-admin-shell.tsx");
  for (const label of ["대시보드", "회원", "고객·영업", "컨설턴트·직원", "교육", "콘텐츠", "프로젝트", "마켓", "금융", "매출·정산", "성과", "설정"]) assert.match(shell, new RegExp(label));
  assert.doesNotMatch(shell, /bg-gradient/);
});

test("Admin shell uses a distinct labeled high-risk context with neutral chrome", async () => {
  const [shell, header, sidebar] = await Promise.all([read("src/components/admin/admin-shell.tsx"), read("src/components/admin/admin-header.tsx"), read("src/components/admin/admin-sidebar.tsx")]);
  assert.match(header, /관리자 · 통합 관제센터/);
  assert.match(sidebar, /bg-neutral-950/);
  assert.match(shell, /admin-main/);
  assert.doesNotMatch(header, /border-violet-100/);
});

test("Multi-role context remains a compact filter and never grants authority", async () => {
  const overview = await read("src/components/my/unified-workspace-overview.tsx");
  assert.match(overview, /전체 업무 ▾/);
  assert.match(overview, /권한이나 DATA 범위를 바꾸지 않습니다/);
});
