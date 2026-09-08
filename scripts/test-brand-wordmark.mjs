import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("wordmark uses the approved Master Logo asset without recoloring", async () => {
  const [component, css] = await Promise.all([read("../src/components/brand/bizaito-wordmark.tsx"), read("../src/app/globals.css")]);
  for (const token of ["--bizaito-biz", "--bizaito-ai", "--bizaito-to"]) assert.match(css, new RegExp(token));
  assert.match(component, /bizaito-logo-transparent\.png/);
  assert.doesNotMatch(component, /filter:|hue-rotate|grayscale/);
});

test("screen readers receive one brand name from the official image", async () => {
  const component = await read("../src/components/brand/bizaito-wordmark.tsx");
  assert.match(component, /alt="BIZAITO"/);
});

test("shared chrome and Home use the same approved Master Logo source", async () => {
  const [logo, footer, home, workspace] = await Promise.all([read("../src/components/layout/logo.tsx"), read("../src/components/layout/footer.tsx"), read("../src/components/discovery/question-first-home.tsx"), read("../src/components/my/member-workspace-shell.tsx")]);
  assert.match(logo, /BizaitoWordmark/);
  assert.match(footer, /<Logo/);
  assert.match(home, /bizaito-logo-transparent\.png/);
  assert.match(workspace, /BizaitoWordmark/);
});

test("brand-bearing product heroes reuse the master component without duplicating it in every page shell", async () => {
  const [shell, data, market, sellerOs] = await Promise.all([read("../src/components/service-page-shell.tsx"), read("../src/components/data/data-hero.tsx"), read("../src/app/market/page.tsx"), read("../src/components/home/seller-os.tsx")]);
  assert.doesNotMatch(shell, /BizaitoWordmark/);
  assert.match(data, /BizaitoWordmark/);
  assert.doesNotMatch(market, /BizaitoWordmark/);
  assert.match(sellerOs, /BizaitoWordmark size="sm" variant="dark"/);
});

test("brand policy documents the single Master Logo source", async () => {
  const doc = await read("../docs/project-reference/THREE_COLOR_BRAND_WORDMARK.md");
  assert.match(doc, /ONE MASTER LOGO/);
  assert.match(doc, /bizaito-logo-transparent\.png/);
});
