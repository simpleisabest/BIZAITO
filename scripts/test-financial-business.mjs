import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { searchCapabilities } from "../src/config/capabilities.ts";
import { buildInsuranceAdvisorPreview, canPreviewAdvisorWorkflow } from "../src/lib/financial/professional-capability.ts";

const read=(path)=>readFile(path,"utf8");

test("Financial is an independent discoverable vertical", async()=>{
  const [verticals,registry]=await Promise.all([read("src/config/business-verticals.ts"),read("src/config/capabilities.ts")]);
  assert.match(verticals,/id: "financial"/);
  assert.match(registry,/id:"financial_business"/);
  assert.equal(searchCapabilities("운영자금이 필요해")[0]?.id,"financial_business");
});

test("preview contains purpose-first categories and no fake product facts",async()=>{
  const preview=await read("src/components/financial/financial-business-preview.tsx");
  for(const marker of ["운영자금이 필요하세요?","대출","보험","정책자금","보증","NO REAL PRODUCT DATA","진행현황"])assert.match(preview,new RegExp(marker));
  assert.doesNotMatch(preview,/interestRate|providerName|eligibility|최저금리|승인 확정|한도 보장/);
});

test("financial remains separate from revenue and sensitive information",async()=>{
  const [standard,shell]=await Promise.all([read("docs/project-reference/BIZAITO_FINANCIAL_BUSINESS_VERTICAL_STANDARD.md"),read("src/components/center/center-admin-shell.tsx")]);
  assert.match(standard,/CONTENT_REVENUE_V1.*CONTENT_SALE.*EDUCATION_FEE.*MARKETPLACE_TRANSACTION/s);
  assert.match(standard,/FINANCIAL_DISTRIBUTION_POLICY/);
  assert.match(shell,/"financial", "금융"/);
  assert.match(shell,/"settlements", "매출·정산"/);
});

test("protected and local preview routes exist",async()=>{
  await Promise.all([read("src/app/center-preview/financial/page.tsx"),read("src/app/center-preview/admin/financial/page.tsx"),read("src/app/[locale]/center/admin/financial/page.tsx")]);
});

test("professional capability preview never becomes an authority source",()=>{
  const verified=buildInsuranceAdvisorPreview("VERIFIED");
  assert.equal(verified.authoritySource,"NONE");
  assert.equal(verified.providerOrAgency,null);
  assert.equal(canPreviewAdvisorWorkflow(verified),true);
  for(const status of ["UNVERIFIED","EXPIRED","SUSPENDED"])assert.equal(canPreviewAdvisorWorkflow(buildInsuranceAdvisorPreview(status)),false);
});

test("verified and non-verified advisor UX stay visibly distinct",async()=>{
  const preview=await read("src/components/financial/financial-business-preview.tsx");
  for(const phrase of ["VERIFIED","UNVERIFIED","EXPIRED","SUSPENDED","BADGE ≠ PERMISSION","보험 니즈 발견","적격 상담사 연결","내 보험고객","갱신관리"])assert.match(preview,new RegExp(phrase));
  assert.match(preview,/NO REAL CUSTOMER DATA/);
  assert.doesNotMatch(preview,/센터 보험수수료|컨설턴트 보험수수료|추천인 보험수수료/);
});
