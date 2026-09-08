import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { evaluateMemberConsentState } from "../src/lib/auth/consent-decision.ts";

const ready = {
  accountStatus: "active",
  configurationReady: true,
  requiredConsentCurrent: true,
  reconsentRequired: false,
};

test("only active members with current required consent are admitted", () => {
  assert.equal(evaluateMemberConsentState(ready).status, "active");
  assert.equal(evaluateMemberConsentState({ ...ready, accountStatus: "consent_pending" }).status, "consent_required");
  assert.equal(evaluateMemberConsentState({ ...ready, requiredConsentCurrent: false }).status, "consent_required");
  assert.equal(evaluateMemberConsentState({ ...ready, reconsentRequired: true }).status, "consent_required");
});

test("restricted account states retain the existing denial policy", () => {
  for (const accountStatus of ["suspended", "withdrawal_pending", "withdrawn"]) {
    assert.equal(evaluateMemberConsentState({ ...ready, accountStatus }).status, "restricted");
  }
});

test("missing legal document configuration fails closed", () => {
  assert.equal(evaluateMemberConsentState({ ...ready, configurationReady: false }).status, "configuration_error");
});

test("optional consent is not part of the member admission decision", () => {
  assert.equal(evaluateMemberConsentState(ready).status, "active");
});

test("optional signup persistence is isolated after required activation", async () => {
  const sql = await readFile(
    new URL("../supabase/migrations/20260827130000_harden_consent_completion_and_optional_settings.sql", import.meta.url),
    "utf8",
  );
  const activation = sql.indexOf("insert into public.profiles");
  const optionalBlock = sql.indexOf("-- Optional evidence must never roll back");
  assert.ok(activation >= 0 && optionalBlock > activation);
  assert.match(sql.slice(optionalBlock), /exception when others then\s+raise warning 'OPTIONAL_CONSENT_STORAGE_FAILED'/);
  assert.match(sql, /grant execute on function public\.set_optional_consent\(text,boolean,text\) to authenticated/);
});

test("Clean TEST required legal-document seed is data-only and target guarded", async () => {
  const [migration, safeApply] = await Promise.all([
    readFile(
      new URL("../supabase/migrations/20260831190000_seed_clean_test_required_legal_documents.sql", import.meta.url),
      "utf8",
    ),
    readFile(new URL("../scripts/database-safety/safe-apply.ps1", import.meta.url), "utf8"),
  ]);

  assert.match(migration, /^-- target-project-ref: gzmaxvukpgxkarenrdjy$/m);
  assert.equal((migration.match(/'terms'/g) ?? []).length, 3);
  assert.equal((migration.match(/'privacy_required'/g) ?? []).length, 3);
  assert.doesNotMatch(migration, /email_advertising|sms_advertising/);
  assert.doesNotMatch(
    migration,
    /\b(?:alter|create|drop|grant|revoke)\s+(?:table|policy|function|schema|role|privilege)|\btruncate\b|\bdelete\s+from\b/i,
  );
  assert.match(migration, /insert into public\.legal_documents/);
  assert.match(migration, /CLEAN_TEST_REQUIRED_DOCUMENT_VERSION_ALREADY_EXISTS/);
  assert.match(migration, /where existing\.document_type = candidate\.document_type/);
  assert.match(migration, /existing\.status = 'published'/);
  assert.match(safeApply, /target-project-ref/);
  assert.match(safeApply, /does not match the linked project\. APPLY IS BLOCKED/);
});

test("email auth crosses the Server Component boundary with the browser cookie singleton", async () => {
  const [signupForm, loginForm, proxy, sessionRoute, browserClient] = await Promise.all([
    readFile(new URL("../src/components/auth/signup-form.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/auth/email-login-form.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/proxy.ts", import.meta.url), "utf8"),
    readFile(new URL("../src/app/auth/session/route.ts", import.meta.url), "utf8"),
    readFile(new URL("../src/lib/supabase/client.ts", import.meta.url), "utf8"),
  ]);

  for (const source of [signupForm, loginForm]) {
    assert.doesNotMatch(source, /syncServerSession|\/auth\/session/);
    assert.match(source, /window\.location\.assign\(/);
    assert.doesNotMatch(source, /router\.push\(/);
    assert.doesNotMatch(source, /localStorage|service_role|SUPABASE_SERVICE_ROLE_KEY/);
  }

  assert.match(sessionRoute, /hasTrustedOrigin\(request\)/);
  assert.match(sessionRoute, /supabase\.auth\.setSession/);
  assert.match(sessionRoute, /supabase\.auth\.getUser/);
  assert.match(sessionRoute, /Cache-Control.*no-store/s);
  assert.doesNotMatch(sessionRoute, /service_role|SUPABASE_SERVICE_ROLE_KEY|console\./);
  assert.match(proxy, /request\.nextUrl\.pathname === "\/auth\/session"/);
  assert.match(browserClient, /isSingleton: true/);
  assert.match(browserClient, /persistSession: true/);
  assert.doesNotMatch(browserClient, /localStorage|console\./);
});

test("Google login and signup UX are distinct while OAuth remains shared", async () => {
  const [loginPage, signupPage, socialButtons] = await Promise.all([
    readFile(new URL("../src/app/login/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/app/signup/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../src/components/auth/social-auth-buttons.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(loginPage, /intent="login"/);
  assert.match(signupPage, /intent="signup"/);
  assert.match(socialButtons, /Google로 로그인/);
  assert.match(socialButtons, /Google로 회원가입/);
  assert.match(socialButtons, /startSocialOAuth\(supabase, provider, redirectTo\.toString\(\)\)/);
});

test("signup consent keeps semantic labels and touch-safe focusable rows", async () => {
  const consentSection = await readFile(
    new URL("../src/components/auth/consent-section.tsx", import.meta.url),
    "utf8",
  );

  assert.match(consentSection, /<fieldset/);
  assert.match(consentSection, /<legend className="sr-only">회원가입 약관 동의<\/legend>/);
  assert.match(consentSection, /<label className=/);
  assert.match(consentSection, /min-h-11/);
  assert.match(consentSection, /focus-within:ring-2/);
  assert.match(consentSection, /type="checkbox"/);
  assert.doesNotMatch(consentSection, /tabIndex=\{-1\}|aria-hidden="true"/);
});
