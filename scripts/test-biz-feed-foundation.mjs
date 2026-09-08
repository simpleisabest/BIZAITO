import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";

const read = (file) => fs.readFileSync(new URL(`../${file}`, import.meta.url), "utf8");

test("BIZ FEED adapts existing community and product routes", () => {
  const source = read("src/lib/content/biz-feed.ts");
  assert.match(source, /communityItems/);
  for (const route of ["/news", "/market", "/opportunity-maker"]) assert.match(source, new RegExp(route));
  for (const filter of ["전체", "뉴스", "커뮤니티", "마켓", "Opportunity"]) assert.match(source, new RegExp(`"${filter}"`));
});

test("feed state restores filter, tab and scroll without durable storage", () => {
  const source = read("src/components/community/biz-feed.tsx");
  assert.match(source, /sessionStorage/);
  assert.match(source, /scrollY/);
  assert.match(source, /tab: "feed"/);
  assert.match(source, /scrollTo/);
  assert.doesNotMatch(source, /localStorage|supabase|fetch\(/);
});

test("content actions and events preserve the approved contracts", () => {
  const source = read("src/lib/content/contracts.ts");
  for (const action of ["like", "comment", "save", "share", "need", "promote"]) assert.match(source, new RegExp(`"${action}"`));
  for (const event of ["view", "profile_visit", "consult", "lead", "purchase", "refund", "ad_click"]) assert.match(source, new RegExp(`"${event}"`));
  const component = read("src/components/community/biz-feed.tsx");
  assert.match(component, /name !== "promote" \|\| canPromoteContent\(item, viewerUserId\)/);
  const adapter = read("src/lib/content/biz-feed.ts");
  assert.match(adapter, /viewerUserId && item\.authorUserId && viewerUserId === item\.authorUserId/);
  assert.doesNotMatch(adapter, /authorOwned/);
  assert.doesNotMatch(component, /href=["'{`]\/(?:promote|ads)|광고센터/);
});
