import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("global tokens are monochrome-first while official logo colors remain", async () => {
  const css = await read("src/app/globals.css");
  assert.match(css, /--background: #fafafa/);
  assert.match(css, /--foreground: #171717/);
  assert.match(css, /--bizaito-biz: var\(--brand-primary\)/);
  assert.match(css, /--focus-ring: #404040/);
});

test("shared controls use neutral surfaces and accessible touch targets", async () => {
  const [button, input, card, badge, tabs] = await Promise.all([
    read("src/components/ui/button.tsx"), read("src/components/ui/input.tsx"),
    read("src/components/ui/card.tsx"), read("src/components/ui/badge.tsx"),
    read("src/components/ui/tabs.tsx"),
  ]);
  assert.match(button, /min-h-11/);
  assert.doesNotMatch(button, /bg-brand-gradient/);
  assert.match(input, /focus:ring-2/);
  assert.doesNotMatch(card, /shadow-sm/);
  assert.match(badge, /success.*warning.*error/s);
  assert.match(tabs, /border-b-2/);
});

test("shared navigation and logo use neutral selection and the master asset", async () => {
  const [desktop, mobile, logo] = await Promise.all([
    read("src/components/layout/desktop-navigation.tsx"),
    read("src/components/layout/mobile-navigation.tsx"),
    read("src/components/layout/logo.tsx"),
  ]);
  assert.doesNotMatch(desktop, /bg-brand-gradient/);
  assert.doesNotMatch(mobile, /bg-brand-gradient/);
  assert.match(logo, /BizaitoWordmark/);
});
