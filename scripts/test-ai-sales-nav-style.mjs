import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const navigation = fs.readFileSync("src/config/navigation.ts", "utf8");
const desktop = fs.readFileSync("src/components/layout/desktop-navigation.tsx", "utf8");
const mobile = fs.readFileSync("src/components/layout/mobile-navigation.tsx", "utf8");

test("AI SALES has no permanent emphasis", () => {
  assert.match(navigation, /aiSales: \{ id: "ai-sales", label: "AI SALES", href: "\/ai-sales" \}/);
  assert.doesNotMatch(navigation, /aiSales:[^\n]*emphasis/);
});
test("desktop and mobile share the standard navigation state system", () => {
  assert.match(desktop, /isCurrentPath/); assert.match(mobile, /isCurrentPath/);
  assert.doesNotMatch(navigation, /AI SALES[^\n]*gradient/i);
});
