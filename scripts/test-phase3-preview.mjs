import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Physical AI is present in public desktop and mobile navigation source", async () => {
  const [navigation, desktop, mobile] = await Promise.all([read("src/config/navigation.ts"), read("src/components/layout/desktop-navigation.tsx"), read("src/components/layout/mobile-navigation.tsx")]);
  assert.match(navigation, /physicalAi/);
  assert.match(navigation, /PHYSICAL AI/);
  assert.match(desktop, /mainNavigation/);
  assert.match(mobile, /mainNavigation/);
});

test("Control Center is an isolated development Preview", async () => {
  const [page, layout, proxy, shell] = await Promise.all([read("src/app/admin-preview/ai-workforce/page.tsx"), read("src/app/admin-preview/layout.tsx"), read("src/proxy.ts"), read("src/components/layout/route-aware-shell.tsx")]);
  assert.match(page, /FOUNDATION.*PREVIEW/);
  assert.match(page, /45/);
  assert.match(page, /40/);
  assert.match(page, /5/);
  assert.match(layout, /routeBase="\/admin-preview"/);
  assert.match(proxy, /admin-preview/);
  assert.match(shell, /isLocalAdminPreview/);
  assert.doesNotMatch(page, /supabase|createAdminClient|fetch\(|openai|Notification\.requestPermission/i);
});

test("Control Center renders governance and planned-role structures", async () => {
  const page = await read("src/app/admin-preview/ai-workforce/page.tsx");
  for (const label of ["DEPARTMENT OVERVIEW", "AGENT REGISTRY", "THREE-LINE CONTROL", "AI CROSS-CHECK MONITOR", "CHIEF OF STAFF BRIEFING", "AGENT WATCHDOG", "0 COST CONTROL", "NOT CONNECTED"]) assert.match(page, new RegExp(label));
  assert.match(page, /LINE 1/);
  assert.match(page, /LINE 2/);
  assert.match(page, /LINE 3/);
  assert.match(page, /HUMAN APPROVAL REQUIRED/);
});
