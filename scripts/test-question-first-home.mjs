import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const home = fs.readFileSync("src/app/page.tsx", "utf8");
const component = fs.readFileSync("src/components/discovery/question-first-home.tsx", "utf8");
const questions = fs.readFileSync("src/config/capability-questions.ts", "utf8");
const header = fs.readFileSync("src/components/layout/header.tsx", "utf8");
const shell = fs.readFileSync("src/components/layout/route-aware-shell.tsx", "utf8");

test("home is Question-First with the approved Master Logo and no primary account CTA", () => {
  assert.match(home, /QuestionFirstHome isAuthenticated=\{isAuthenticated\}/);
  assert.doesNotMatch(home, /HeroEcosystemVisual|CapabilityCommand|PurposeSelector/);
  assert.match(component, /bizaito-logo-transparent\.png/);
  assert.match(component, /무엇을 도와드릴까요/);
  assert.match(component, /하고 싶은 일을 말씀해 주세요/);
});

test("adaptive quick questions connect plain-language problems to capability ids", () => {
  for (const text of ["고객을 늘릴까요", "사업을 홍보해볼까요", "무언가 만들어드릴까요", "사업을 점검해볼까요", "판매를 시작해볼까요", "강의하거나 배우고", "다른 도움이"]) {
    assert.match(questions, new RegExp(text));
  }
  assert.match(component, /capabilities\.find/);
  assert.match(component, /useState\(true\)/);
});

test("question interaction preserves focus opening and six creation follow-ups", () => {
  assert.match(component, /onFocus=\{\(\) => \{ setQuestionOpen\(true\)/);
  assert.match(component, /questionOpen \? <div aria-label="도움 질문"/);
  for (const text of ["홈페이지가 필요하세요", "블로그 글을 써볼까요", "숏폼을 만들어볼까요", "홍보 이미지를 만들어볼까요", "PPT를 만들어볼까요", "음악을 만들어볼까요"]) {
    assert.match(questions, new RegExp(text));
  }
});

test("menu is secondary and capability states remain truthful", () => {
  assert.match(component, /전체 기능 보기/);
  assert.match(component, /aria-expanded/);
  for (const state of ["이용 가능", "PREVIEW", "COMING SOON"]) assert.match(component, new RegExp(state));
  assert.match(component, /저장·발행·개인 기록/);
  assert.match(component, /item\.comingSoon \? <div aria-disabled="true"/);
});

test("mobile controls satisfy touch targets and only validate the existing auth session", () => {
  assert.match(component, /min-h-14/);
  assert.match(component, /min-h-16/);
  assert.doesNotMatch(component, /fetch\(|server action/i);
  assert.match(component, /auth\.getUser\(\)/);
});

test("guest auth is quiet at the hero bottom and hidden for a valid session", () => {
  assert.match(component, /aria-label="회원 시작"/);
  assert.match(component, /로그인/);
  assert.match(component, /무료 회원가입/);
  assert.match(component, /!hasValidSession \?/);
  assert.match(header, /actions \?\? \(isQuestionFirstHome \? null : <GuestAuthActions/);
  assert.match(shell, /!isQuestionFirstHome && <GlobalConversionCTA/);
});
