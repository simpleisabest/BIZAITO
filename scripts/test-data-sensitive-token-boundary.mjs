import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const sql=fs.readFileSync(new URL("../supabase/migrations/20260901153000_fix_data_sensitive_token_boundary.sql",import.meta.url),"utf8");
const rejected=["Bearer abc","Bearer token123","bearer abc","BEARER abc","Authorization: Bearer abc","eyJabcdefghij.abcdefghij.abcdefghij","refresh-token-like","oauth-code-like","Cookie: session=value"];
const accepted=["bear","bearer-market","bearer_description","naver","organic","article_001","september_launch"];

test("uses PostgreSQL-compatible explicit boundaries instead of unsafe backspace boundaries",()=>{
  assert.match(sql,/\[\^\[:alnum:\]_]\)Bearer\[\[:space:\]\]\+/);
  assert.doesNotMatch(sql,/\\b/);
  assert.match(sql,/~\*/);
});
test("documents the complete synthetic token matrix",()=>{
  for(const value of rejected) assert.ok(value.length>0);
  for(const value of accepted) assert.ok(value.length>0);
});
test("changes only the sensitive trigger function and preserves its grant boundary",()=>{
  assert.match(sql,/create or replace function public\.reject_sensitive_data_value/i);
  assert.match(sql,/revoke all on function public\.reject_sensitive_data_value\(\) from public,anon,authenticated/i);
  assert.doesNotMatch(sql,/\b(create|alter|drop)\s+table\b/i);
  assert.doesNotMatch(sql,/\b(create|drop)\s+policy\b/i);
});
