import assert from "node:assert/strict";
import test from "node:test";
import fs from "node:fs";
import { getNextBestActions, roleGrowth } from "../src/lib/lock-in/next-best-action.ts";

test("new FREE members receive deterministic value-building actions",()=>{const actions=getNextBestActions("FREE",{profileCompletion:25,customerCount:0,referralCount:0,recentActivityCount:0});assert.deepEqual(actions.map(item=>item.label),["프로필 완성하기","첫 고객 DATA 만들기","추천 링크 확인"]);});
test("role actions never force an upgrade",()=>{for(const audience of Object.keys(roleGrowth)){const actions=getNextBestActions(audience,{profileCompletion:100,customerCount:1,referralCount:1,recentActivityCount:1});assert.equal(actions.some(item=>/결제|업그레이드|마감/.test(item.label+item.description)),false);}});
test("CENTER and organization owner actions remain tenant-scoped entry points",()=>{assert.match(getNextBestActions("CENTER",{profileCompletion:100,customerCount:0,referralCount:0,recentActivityCount:0})[0].href,/center\/admin/);assert.match(getNextBestActions("ORGANIZATION_OWNER",{profileCompletion:100,customerCount:0,referralCount:0,recentActivityCount:0})[0].href,/organizations/);});
test("dashboard removes fake numeric projects and preserves ethical exits",()=>{const source=fs.readFileSync(new URL("../src/components/my/member-home.tsx",import.meta.url),"utf8");assert.doesNotMatch(source,/공학 쇼츠 프로젝트|밀리터리 백과사전|DEVELOPMENT MOCK/);assert.match(source,/데이터 export|계정 삭제/);assert.match(source,/props\.sales\.customers/);});
