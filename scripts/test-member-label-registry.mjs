import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const labels = fs.readFileSync("src/config/labels.ts", "utf8");
const bottomNavigation = fs.readFileSync("src/components/my/member-bottom-navigation.tsx", "utf8");

test("member label registry owns the bounded mobile labels", () => {
  for (const value of ["홈", "NEWS", "AI", "MY", "HELP"]) assert.match(labels, new RegExp(value));
  assert.match(labels, /as const/);
});

test("member bottom navigation consumes labels without changing routes", () => {
  assert.match(bottomNavigation, /@\/config\/labels/);
  assert.match(bottomNavigation, /memberLabels\.(home|news|ai|account|help)/);
  for (const route of ["/my", "/news", "/tools", "/my/account", "/ko/help"]) assert.match(bottomNavigation, new RegExp(route));
  assert.match(bottomNavigation, /aria-current/);
});
