import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { contextQnaHref,findQna,qnaEntries,searchQna } from "../src/lib/qna/catalog.ts";

test("common support problems resolve to verified knowledge",()=>{
  for(const [query,slug] of [["구글 로그인이 안돼요","google-login-error"],["엑셀이 안 올라가요","csv-upload-checklist"],["기사를 어떻게 제출하나요","news-submit-flow"],["센터 정산","center-settlement-status"]]) assert.equal(searchQna(query)[0]?.slug,slug);
});
test("public Q&A has structured answers and explicit trust state",()=>{for(const item of qnaEntries){assert.ok(["verified","solved","official"].includes(item.status));assert.ok(item.problem&&item.cause&&item.steps.length&&item.verification&&item.fallback);assert.equal(findQna(item.slug)?.public,true);}});
test("context routes map to Q&A categories",()=>{assert.match(contextQnaHref("/ko/news/write"),/NEWS/);assert.match(contextQnaHref("/data"),/DATA/);assert.match(contextQnaHref("/login"),/Google/);assert.match(contextQnaHref("/center/settlement"),/%EC%A0%95%EC%82%B0/);});
test("schema proposal fails closed",()=>{const sql=readFileSync(new URL("../supabase/proposals/20260901180000_create_qna_foundation.sql",import.meta.url),"utf8");assert.match(sql,/enable row level security/gi);assert.match(sql,/default 'PRIVATE'/);assert.match(sql,/status='WAITING'/);assert.match(sql,/revoke all .* from public, anon/i);assert.doesNotMatch(sql,/grant\s+(insert|update|delete).*\s+to\s+anon/i);});
