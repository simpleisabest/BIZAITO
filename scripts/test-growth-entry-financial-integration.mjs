import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { searchCapabilities } from "../src/config/capabilities.ts";
import { primaryHomeQuestionGroups } from "../src/config/capability-questions.ts";
import { routeBusinessNeed } from "../src/lib/growth/business-need-router.ts";

const read=(path)=>readFile(path,"utf8");

test("generic Home stays simple with five result-first questions",()=>{
  assert.equal(primaryHomeQuestionGroups.length,5);
  for(const text of ["고객을 늘릴까요","상품 판로를 찾아볼까요","일거리나 사업기회가 필요하세요","사업자금이나 금융 도움이 필요하세요","사업을 홍보해볼까요"])assert.equal(primaryHomeQuestionGroups.some(group=>group.question.includes(text)),true);
});

test("business need router maps plain language to the approved products",()=>{
  const cases=[["고객이 필요해","NEED_CUSTOMERS","/customer-maker"],["상품은 있는데 어디서 팔지 모르겠어요","NEED_MARKET","/market-maker"],["기술은 있는데 일거리가 필요해","NEED_OPPORTUNITY","/opportunity-maker"],["운영자금이 필요해","NEED_FINANCE","/center-preview/financial"],["사업을 홍보하고 싶어","NEED_PROMOTION","/my/marketing"]];
  for(const [query,need,route] of cases)assert.deepEqual(routeBusinessNeed(query),{need,route});
});

test("Capability Registry discovers market, opportunity and financial entries",()=>{
  assert.equal(searchCapabilities("상품은 있는데 판로가 필요해")[0]?.id,"market_maker");
  assert.equal(searchCapabilities("기술은 있는데 일거리가 필요해")[0]?.id,"opportunity_maker");
  assert.equal(searchCapabilities("사업자금이나 금융 도움이 필요해")[0]?.id,"financial_business");
});

test("purpose products are frontend orchestration with honest empty authority",async()=>{
  const [ui,standard]=await Promise.all([read("src/components/growth/purpose-maker-preview.tsx"),read("docs/project-reference/BIZAITO_GROWTH_ENTRY_FINANCIAL_INTEGRATION_STANDARD.md")]);
  for(const phrase of ["추천 경로 · 아직 실행되지 않음","NO TRANSACTION · NO GUARANTEE","확인되지 않은 일거리나 담당자를 만들지 않습니다","외부 거래를 자동 거래로 분류하지 않으며"])assert.match(ui,new RegExp(phrase));
  assert.doesNotMatch(ui,/fetch\(|supabase|insert\(|update\(|rpc\(/i);
  assert.match(standard,/CENTER_PERMISSION ≠ INSURANCE_QUALIFICATION/);
  assert.match(standard,/CONTENT_SALE.*EDUCATION_FEE.*MARKETPLACE_TRANSACTION/s);
});

test("Market Maker and Opportunity Maker routes exist and remain non-indexed",async()=>{
  for(const path of ["src/app/market-maker/page.tsx","src/app/opportunity-maker/page.tsx"]){const route=await read(path);assert.match(route,/index:false/);assert.match(route,/PurposeMakerPreview/);}
});
