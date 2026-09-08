import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { searchCapabilities } from "../src/config/capabilities.ts";
import { createCustomerMakerPlan, customerMakerQuestions } from "../src/lib/customer-maker/plan.ts";

const read=(path)=>readFile(path,"utf8");

test("Customer Maker is the first customer acquisition capability",()=>{
  for(const phrase of ["고객이 필요해","고객을 늘리고 싶어","손님이 필요해","상담 문의를 늘리고 싶어","이번 달 고객을 모으고 싶어"])assert.equal(searchCapabilities(phrase)[0]?.id,"customer_maker");
});

test("five minimum questions create a structured recommended plan",()=>{
  assert.equal(customerMakerQuestions.length,5);
  const plan=createCustomerMakerPlan({business:"카페",region:"송도",customer:"직장인",offer:"점심 세트",goal:"문의 늘리기"});
  for(const key of ["target","offer","channel","content","cta","landing","leadCapture","followUp"])assert.ok(plan[key]);
});

test("public preview gives value before signup without mutation or fake customer claims",async()=>{
  const [ui,standard]=await Promise.all([read("src/components/customer-maker/customer-maker-preview.tsx"),read("docs/project-reference/BIZAITO_CUSTOMER_MAKER_STANDARD.md")]);
  for(const phrase of ["PLAN · RECOMMENDED, NOT FACT","고객 획득 계획","CUSTOMER MAKER BOARD","실제 입력 완료 기준","계획만 볼까요, BIZAITO와 실행해볼까요","진행상황을 저장할까요","NO OUTCOME GUARANTEE"])assert.match(ui,new RegExp(phrase));
  assert.match(standard,/VISITOR ≠ LEAD ≠ CUSTOMER/);
  assert.doesNotMatch(ui,/fetch\(|supabase|insert\(|update\(|rpc\(/i);
});

test("orchestration reuses owned capability routes and preserves regulated boundaries",async()=>{
  const [ui,standard,questions]=await Promise.all([read("src/components/customer-maker/customer-maker-preview.tsx"),read("docs/project-reference/BIZAITO_CUSTOMER_MAKER_STANDARD.md"),read("src/config/capability-questions.ts")]);
  for(const route of ["/data","/ko/news/blog","/my/marketing","/tools","/my/customers","/business","/pro"])assert.match(ui,new RegExp(route.replaceAll("/","\\/")));
  assert.doesNotMatch(ui,/\/(?:admin|center|challenge|member)-preview/);
  assert.match(questions,/capabilityId: "customer_maker"/);
  assert.match(standard,/Financial Qualification/);
});

test("route exists and is non-indexed while backend is absent",async()=>{
  const route=await read("src/app/customer-maker/page.tsx");
  assert.match(route,/index: false/);
  assert.match(route,/CustomerMakerPreview/);
});
