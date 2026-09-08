import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { hasRecentAuthentication, requiresRiskBasedReauthentication } from "../src/lib/auth/risk-based-reauth.ts";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("browser auth uses Supabase SSR cookie storage with persistence and automatic refresh", async () => {
  const client = await read("src/lib/supabase/client.ts");
  assert.match(client, /createBrowserClient/);
  assert.match(client, /autoRefreshToken: true/);
  assert.match(client, /persistSession: true/);
  assert.doesNotMatch(client, /localStorage|sessionStorage/);
});

test("request boundary refresh and logout preserve the existing secure cookie lifecycle", async () => {
  const [proxy, logout] = await Promise.all([read("src/lib/supabase/proxy.ts"), read("src/app/auth/logout/route.ts")]);
  assert.match(proxy, /supabase\.auth\.getClaims\(\)/);
  assert.match(proxy, /response\.cookies\.set/);
  assert.match(logout, /signOut\(\{ scope: "local" \}\)/);
});

test("valid members bypass login while expired sessions get explicit recovery UX", async () => {
  const [login, continuity, memberCenter] = await Promise.all([read("src/app/login/page.tsx"), read("src/components/auth/session-continuity.tsx"), read("src/lib/member/member-center.ts")]);
  assert.match(login, /access\.status === "active"/);
  assert.match(login, /redirect\(nextPath === "\/" \? "\/my" : nextPath\)/);
  assert.match(continuity, /TOKEN_REFRESHED/);
  assert.match(continuity, /SIGNED_OUT/);
  assert.match(continuity, /setRefreshFailed\(true\)/);
  assert.doesNotMatch(continuity, /syncServerSession|setInterval|retry|localStorage/);
  assert.match(memberCenter, /reason=session_required/);
});

test("restored valid members do not receive anonymous signup conversion prompts", async () => {
  const globalCta = await read("src/components/conversion/global-conversion-cta.tsx");
  assert.match(globalCta, /auth\.getUser\(\)/);
  assert.match(globalCta, /if \(hasValidSession\) return null/);
});

test("risk-based reauthentication is limited to the approved sensitive categories", () => {
  for (const action of ["password_change", "primary_email_change", "core_account_change", "super_admin_role_change", "payment", "settlement", "revenue_distribution", "security_settings_change"]) {
    assert.equal(requiresRiskBasedReauthentication(action), true);
  }
  for (const normalAction of ["read_dashboard", "session_restore", "token_refresh", "logout", "question_first_home"]) {
    assert.equal(requiresRiskBasedReauthentication(normalAction), false);
  }
});

test("recent authentication window is bounded and rejects future or invalid timestamps", () => {
  const now = Date.parse("2026-09-02T04:00:00.000Z");
  assert.equal(hasRecentAuthentication("2026-09-02T03:50:00.000Z", now), true);
  assert.equal(hasRecentAuthentication("2026-09-02T03:44:59.999Z", now), false);
  assert.equal(hasRecentAuthentication("2026-09-02T04:00:01.000Z", now), false);
  assert.equal(hasRecentAuthentication(undefined, now), false);
});
