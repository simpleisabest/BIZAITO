import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("Smart Launcher uses the capability registry and honest data states", async () => {
  const launcher = await read("src/components/member/smart-launcher.tsx");
  const registry = await read("src/config/capabilities.ts");
  assert.match(launcher, /capabilities, launcherInitialCapabilityIds/);
  assert.match(registry, /icon:string/);
  assert.match(registry, /launcherInitialCapabilityIds/);
  assert.match(launcher, /저장된 최근 작업 연결 전입니다/);
  assert.match(launcher, /사용 기록 연결 전입니다/);
  assert.match(launcher, /RECOMMENDED · 기본 추천/);
  assert.match(launcher, /localStorage\.setItem\(FAVORITES_KEY/);
  assert.doesNotMatch(launcher, /access.?token|refresh.?token|supabase/i);
});

test("launcher and profile menus preserve keyboard and real-action boundaries", async () => {
  const launcher = await read("src/components/member/smart-launcher.tsx");
  const profile = await read("src/components/member/member-profile-menu.tsx");
  const header = await read("src/components/layout/header.tsx");
  assert.match(launcher, /aria-modal="true"/);
  assert.match(launcher, /event\.key === "Escape"/);
  assert.match(launcher, /grid-cols-3/);
  assert.match(profile, /event\.key === "Escape"/);
  assert.match(profile, /action="\/auth\/logout" method="post"/);
  assert.doesNotMatch(profile, /구독·결제|\/payment|\/settlement/);
  assert.match(header, /<SmartLauncher \/><MemberProfileMenu \/>/);
  assert.match(header, /auth\.getUser\(\)/);
});
