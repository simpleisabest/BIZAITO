import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { communityItems,findCommunityItem,searchCommunity } from "../src/lib/community/catalog.ts";

test("real business problems connect to Seller OS and verified resources",()=>{for(const item of communityItems){assert.ok(item.problem&&item.causes.length&&item.dataChecks.length&&item.steps.length);assert.ok(["FIND","CONVERT","SELL","GROW"].includes(item.sellerStage));assert.ok(item.relatedHelp&&item.relatedQna&&item.relatedNews&&item.relatedFeature);assert.equal(findCommunityItem(item.slug)?.official,true);}});
test("natural problem search finds relevant guidance",()=>{assert.equal(searchCommunity("광고 문의")[0]?.slug,"ads-no-inquiries");assert.equal(searchCommunity("고객DB 활용")[0]?.slug,"customer-db-unused");assert.equal(searchCommunity("쇼츠 구매")[0]?.slug,"shorts-views-no-sales");});
test("HOT UI refuses fake popularity",()=>{const source=readFileSync(new URL("../src/components/community/community-home.tsx",import.meta.url),"utf8");assert.match(source,/실제 반응 데이터 대기/);assert.match(source,/인기 순위나 숫자를 만들지 않습니다/);});
test("community schema proposal fails closed",()=>{const sql=readFileSync(new URL("../supabase/proposals/20260901203000_create_community_growth_foundation.sql",import.meta.url),"utf8");assert.match(sql,/default 'PRIVATE'/);assert.match(sql,/default 'PENDING'/g);assert.match(sql,/enable row level security/g);assert.match(sql,/visibility='PUBLIC' and moderation_status='APPROVED'/);assert.doesNotMatch(sql,/grant\s+(insert|update|delete).*\s+to\s+anon/i);assert.doesNotMatch(sql,/content\.moderate|super_admin/i);});
test("AI first answer blocks sensitive values and avoids certainty claims",()=>{const source=readFileSync(new URL("../src/components/community/community-question-form.tsx",import.meta.url),"utf8");assert.match(source,/password\|비밀번호\|otp\|oauth/);assert.match(source,/확실하지 않은 사실을 단정하지 않습니다/);assert.doesNotMatch(source,/supabase\.from/);});
