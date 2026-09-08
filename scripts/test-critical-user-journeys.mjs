import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Home ends at the five-question discovery surface", async () => {
  const [page, home, groups] = await Promise.all([read("src/app/page.tsx"), read("src/components/discovery/question-first-home.tsx"), read("src/config/capability-questions.ts")]);
  assert.match(page, /QuestionFirstHome/);
  assert.doesNotMatch(page, /LeadMagnet|SellerOs|ValueLadder|PromotionSlot/);
  assert.match(home, /text-3xl font-semibold/);
  assert.match(groups, /primaryHomeQuestionGroups/);
});

test("Maker journeys put the member goal and question before the execution path", async () => {
  const [customer, purpose] = await Promise.all([read("src/components/customer-maker/customer-maker-preview.tsx"), read("src/components/growth/purpose-maker-preview.tsx")]);
  assert.match(customer, /고객을 만들고 싶으세요/);
  assert.match(customer, /createCustomerMakerPlan/);
  assert.match(purpose, /PRODUCT.*TARGET.*CHANNEL DISCOVERY/s);
  assert.match(purpose, /CAPABILITY.*OPPORTUNITY TYPE.*DISCOVERY/s);
});

test("Center, Financial and Customer journeys preserve truthful state boundaries", async () => {
  const [center, financial, customers, timeline] = await Promise.all([read("src/components/center/center-admin-dashboard.tsx"), read("src/components/financial/financial-business-preview.tsx"), read("src/app/my/customers/page.tsx"), read("src/components/customer-365/customer-timeline.tsx")]);
  assert.match(center, /센터 운영 상태를 확인하세요/);
  assert.match(center, /DATA UNAVAILABLE/);
  assert.match(financial, /어떤 금융 도움이 필요하세요/);
  assert.match(customers, /title="내 고객"/);
  assert.match(customers, /고객 정보를 불러오지 못했습니다/);
  assert.match(timeline, /불러오는 중|활동 기록을 불러오지 못했습니다/);
});

test("Auth remains quiet and persistent-session compatible", async () => {
  const [login, signup] = await Promise.all([read("src/app/login/page.tsx"), read("src/app/signup/page.tsx")]);
  assert.match(login, /access.status === "active".*redirect/s);
  assert.match(login, /저장한 작업과 고객 관리를 이어가세요/);
  assert.match(signup, /필요한 결과를 저장하고 다음 작업을 이어갈 때/);
});

test("Shared journey states never expose raw developer errors", async () => {
  const state = await read("src/components/ui/state-panel.tsx");
  for (const tone of ["loading", "empty", "error", "success"]) assert.match(state, new RegExp(tone));
  assert.doesNotMatch(state, /stack|exception|SQLSTATE/i);
});
