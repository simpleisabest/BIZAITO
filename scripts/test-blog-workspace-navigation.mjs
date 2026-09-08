import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
const component=fs.readFileSync("src/components/news/blog-hub.tsx","utf8"); const page=fs.readFileSync("src/app/[locale]/news/blog/page.tsx","utf8");
test("Blog workspace preserves five items",()=>{for(const label of ["글쓰기","내 글","관심 글","구독","검색"])assert.match(component,new RegExp(label));assert.match(component,/aria-label="블로그 메뉴"/)});
test("workspace stays inside NEWS",()=>{assert.match(component,/\$\{locale\}\/news\/blog/);assert.doesNotMatch(component,/href="\/blog"/);assert.match(page,/BlogHub/)});
test("unapplied capabilities fail closed",()=>{assert.match(component,/Remote 저장·구독 모델이 승인되기 전/);assert.match(component,/실제 BLOG 저장·제출·발행/);assert.doesNotMatch(component,/supabase|fetch\(|server action/i)});
test("search is synthetic and honest",()=>{assert.match(component,/SYNTHETIC/);assert.match(component,/검색 결과가 없습니다/);assert.match(page,/slice\(0,120\)/)});
