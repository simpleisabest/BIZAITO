import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const home=readFileSync(new URL("../src/app/page.tsx",import.meta.url),"utf8");
const purpose=readFileSync(new URL("../src/components/home/purpose-selector.tsx",import.meta.url),"utf8");
const seller=readFileSync(new URL("../src/components/home/seller-os.tsx",import.meta.url),"utf8");
const member=readFileSync(new URL("../src/components/my/member-purpose-onboarding.tsx",import.meta.url),"utf8");

test("home starts from the member question and delegates actions to the question-first experience",()=>{assert.match(home,/QuestionFirstHome/);assert.match(home,/무엇을 도와드릴까요/);assert.match(home,/getCurrentMemberAccess/);assert.match(home,/isAuthenticated/);});
test("purpose selector covers nine customer intents",()=>{for(const intent of ["고객을 찾고","홍보하고","판매하고","고객을 관리","AI를 배우고","Consultant로 활동하고 싶어요","콘텐츠를 만들고","센터를 운영","협회·단체·모임"]){assert.match(purpose,new RegExp(intent));}assert.doesNotMatch(purpose,/강사로/);});
test("Seller OS has sixteen steps and mobile-specific tabs",()=>{for(const group of ["FIND","CONVERT","SELL","GROW"])assert.match(seller,new RegExp(group));for(let step=1;step<=16;step++)assert.match(seller,new RegExp(`\\[${step},`));assert.match(seller,/role="tablist"/);assert.match(seller,/전체 흐름/);});
test("member activation asks for a first-value goal without changing authority",()=>{assert.match(member,/BIZAITO에서 무엇을 하고 싶으세요/);assert.match(member,/권한을 변경하지 않습니다/);assert.match(member,/activation_goal_selected/);assert.doesNotMatch(member,/supabase|role|permission/);});
