import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (relativePath) => readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8");

const serviceShell = read("src/components/service-page-shell.tsx");
const globalCss = read("src/app/globals.css");
const footer = read("src/components/layout/footer.tsx");

test("service preview routes disclose status and provide safe next actions", () => {
  for (const route of ["academy", "pro", "projects", "ai-sales", "physical-ai"]) {
    const source = read(`src/app/${route}/page.tsx`);
    assert.match(source, /status=/, `${route} must disclose its current status`);
    assert.match(source, /actions=/, `${route} must expose a next action`);
    assert.doesNotMatch(source, /ACTIVE|운영 중/, `${route} must not claim an unverified active backend`);
  }
  assert.match(serviceShell, /현재 상태/);
  assert.match(serviceShell, /지금 할 수 있는 일/);
  assert.match(serviceShell, /helpHref/);
});

test("migrated discovery routes preserve honest empty and recovery states", () => {
  const market = read("src/app/market/page.tsx");
  const search = read("src/app/search/page.tsx");
  assert.match(market, /데이터 부족/);
  assert.match(market, /판매전략은 상품별로 설정합니다/);
  assert.match(search, /입력해 주세요|결과가 아직 없습니다/);
  assert.doesNotMatch(market, /가짜|샘플 거래|실시간 거래/);
});

test("priority async routes have non-sensitive loading and recoverable error boundaries", () => {
  for (const route of ["data", "search"]) {
    const loading = read(`src/app/${route}/loading.tsx`);
    const error = read(`src/app/${route}/error.tsx`);
    assert.match(loading, /AsyncPageLoading/);
    assert.match(error, /RecoverablePageError/);
  }
  const recoverable = read("src/components/ui/recoverable-page-error.tsx");
  assert.match(recoverable, /다시 시도/);
  assert.match(recoverable, /HOME/);
  assert.match(recoverable, /HELP/);
  assert.doesNotMatch(recoverable, /error\.message|stack|digest/);
});

test("shared mobile actions meet the 44px source contract", () => {
  assert.match(globalCss, /\.global-search-submit[\s\S]*min-height:\s*2\.75rem/);
  assert.match(footer, /min-h-11/);
  assert.match(footer, /min-w-11/);
});

test("next support and member batch removes dead ends without activating integrations", () => {
  for (const route of ["help/page", "help/[slug]/page", "qna/ask/page", "community/ask/page"]) {
    const source = read(`src/app/[locale]/${route}.tsx`);
    assert.match(source, /phase4-support/);
  }
  const qnaAsk = read("src/app/[locale]/qna/ask/page.tsx");
  const communityAsk = read("src/app/[locale]/community/ask/page.tsx");
  assert.match(qnaAsk, /Q&amp;A 검색으로 돌아가기/);
  assert.match(communityAsk, /비즈니스 광장으로 돌아가기/);
  const customers = read("src/app/my/customers/page.tsx");
  assert.match(customers, /첫 고객 추가/);
  assert.match(customers, /role="alert"/);
  const distribution = read("src/app/my/distribution/page.tsx");
  assert.match(distribution, /실제 외부 배포는 실행되지 않습니다/);
  assert.match(distribution, /가짜 성과는 표시하지 않습니다/);
  assert.doesNotMatch(distribution, /fetch\(|rpc\(|OAuth.*connect|ACTIVE/);
});
