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
