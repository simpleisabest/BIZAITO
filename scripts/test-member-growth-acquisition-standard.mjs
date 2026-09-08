import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const standard = fs.readFileSync("docs/project-reference/BIZAITO_MEMBER_GROWTH_ACQUISITION_STANDARD.md", "utf8");
const philosophy = fs.readFileSync("docs/project-reference/FOUNDER_PHILOSOPHY.md", "utf8");
const contentHub = fs.readFileSync("docs/project-reference/BIZAITO_NEWS_BLOG_CONTENT_HUB_STANDARD.md", "utf8");

test("standard preserves value-before-signup and activation-first principles", () => {
  assert.match(standard, /VALUE BEFORE SIGNUP: REQUIRED/);
  assert.match(standard, /ACTIVATION FIRST: REQUIRED/);
  assert.match(standard, /Signup count is not the primary success metric/);
  assert.match(philosophy, /회원 수보다 활성회원/);
});

test("twelve growth engines share one architecture", () => {
  for (const engine of ["NEWS", "BLOG", "FREE AI TOOLS", "BUSINESS SCORE", "EXPERT/INSTRUCTOR/CREATOR PROFILE", "EDUCATION", "EXTERNAL/PUBLIC DATA CONTENT", "COMMUNITY/Q&A", "MARKETPLACE", "SITE FACTORY PREVIEW", "LOCAL CONTENT", "MEMBER REFERRAL"]) assert.match(standard, new RegExp(engine.replaceAll("/", "\\/")));
  assert.match(standard, /must not become twelve duplicated signup or CRM systems/);
});

test("measurement cannot fabricate CRM or revenue truth", () => {
  assert.match(standard, /Analytics is measurement evidence, never Identity, CRM Customer, Revenue or Settlement source of truth/);
  assert.match(standard, /Visitor is not Customer/);
  assert.match(standard, /Signup is not automatically a CRM Customer/);
});

test("member referral and content revenue stay separate", () => {
  assert.match(standard, /MEMBER REFERRAL acquires members/);
  assert.match(standard, /CONTENT REVENUE REFERRER attributes approved transactions/);
  for (const revenueType of ["CONTENT_SALE", "EDUCATION_FEE", "MARKETPLACE_TRANSACTION"]) assert.match(standard, new RegExp(revenueType));
  assert.match(standard, /Subscription is excluded/);
});

test("Content Hub category and safety contracts remain intact", () => {
  assert.match(contentHub, /GLOBAL CATEGORY V1: APPROVED \(12\)/);
  assert.match(standard, /Travel remains the approved Global Category/);
  assert.match(standard, /Article view alone creates no Customer/);
});

test("missing requested cross references are reported honestly", () => {
  assert.match(standard, /are not present in the repository at this audit point/);
  assert.match(standard, /REMOTE DB: UNCHANGED/);
  assert.match(standard, /PRODUCTION: UNTOUCHED/);
});
