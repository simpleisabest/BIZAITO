import assert from "node:assert/strict";
import test from "node:test";

import { executeLocalAction, step4LocalAdapters } from "../src/lib/business-os/adapters/local.ts";
import { runLocalMoneyLoop } from "../src/lib/business-os/adapters/money-loop.ts";
import { step4ActionContracts, step4ActionIds } from "../src/lib/business-os/contracts/step4-contracts.ts";
import { actionErrorCodes, actionFailure, frontendErrorState } from "../src/lib/business-os/errors/action-error.ts";
import { step4FixtureContext, step4FixtureInput } from "../src/lib/business-os/fixtures/step4-fixtures.ts";

test("all 11 STEP 4 contracts expose the mandatory standard", () => {
  assert.equal(step4ActionContracts.length, 11);
  assert.deepEqual(step4ActionContracts.map((item) => item.actionId), step4ActionIds);
  for (const contract of step4ActionContracts) {
    assert.equal(contract.ownerMaster, "PREMIUM_BUSINESS_OS_MASTER_FREEZE_V1");
    assert.ok(contract.input.length && contract.output.length && contract.errors.length);
    assert.equal(contract.authRequirement, "IDENTITY_REQUIRED");
    assert.equal(contract.tenantScope, "ORGANIZATION");
    assert.equal(contract.evidence, "REQUIRED");
    assert.equal(contract.testStatus, "LOCAL_VERIFIED");
    assert.equal(contract.status, "LOCAL_VERIFIED");
    assert.match(contract.realAdapterInterface, /not-implemented$/);
  }
});

for (const actionId of step4ActionIds) {
  test(`${actionId}: valid input and deterministic mock success`, () => {
    const first = step4LocalAdapters[actionId].execute(step4FixtureInput, step4FixtureContext);
    const second = executeLocalAction(actionId, step4FixtureInput, step4FixtureContext);
    assert.deepEqual(first, second);
    assert.equal(first.ok, true);
    if (first.ok) {
      assert.equal(first.data.isMock, true);
      assert.equal(first.data.source, "BIZAITO_LOCAL_FIXTURE");
      assert.equal(first.data.evidence.length > 0, true);
    }
  });

  test(`${actionId}: invalid, permission, tenant, entitlement and approval guards`, () => {
    assert.equal(executeLocalAction(actionId, { ...step4FixtureInput, evidence: [] }, step4FixtureContext).ok, false);
    const unauthenticated = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, identityId: null });
    assert.equal(unauthenticated.ok ? null : unauthenticated.error.code, "UNAUTHENTICATED");
    const forbidden = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, roles: [] });
    assert.equal(forbidden.ok ? null : forbidden.error.code, "FORBIDDEN");
    const tenantDenied = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, organizationId: "another-organization" });
    assert.equal(tenantDenied.ok ? null : tenantDenied.error.code, "TENANT_SCOPE_DENIED");
    const entitlementDenied = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, capabilities: [] });
    assert.equal(entitlementDenied.ok ? null : entitlementDenied.error.code, "ENTITLEMENT_REQUIRED");
    const contract = step4ActionContracts.find((item) => item.actionId === actionId);
    if (contract?.approvalLevel !== "NONE") {
      const approvalDenied = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, approvals: [] });
      assert.equal(approvalDenied.ok ? null : approvalDenied.error.code, "APPROVAL_REQUIRED");
    }
    const creditDenied = executeLocalAction(actionId, step4FixtureInput, { ...step4FixtureContext, creditStatus: "EXHAUSTED" });
    assert.equal(creditDenied.ok ? null : creditDenied.error.code, "INSUFFICIENT_CREDIT");
  });
}

test("frontend maps every standard error to an explicit non-success state", () => {
  for (const code of actionErrorCodes) {
    const failure = actionFailure(code);
    assert.equal(failure.ok, false);
    if (!failure.ok) {
      const state = frontendErrorState(failure.error);
      assert.equal(state.fakeSuccessAllowed, false);
      assert.ok(state.title && state.message);
    }
  }
});

test("the complete MONEY LOOP is deterministic, connected and side-effect free", () => {
  const first = runLocalMoneyLoop(step4FixtureInput, step4FixtureContext);
  const second = runLocalMoneyLoop(step4FixtureInput, step4FixtureContext);
  assert.deepEqual(first, second);
  assert.equal(first.status, "COMPLETED_LOCAL_MOCK");
  assert.equal(first.brokenAt, null);
  assert.equal(first.steps.length, 11);
  assert.deepEqual(first.steps.map((step) => step.actionId), step4ActionIds);
  assert.equal(first.steps.every((step) => step.result.ok), true);
  assert.deepEqual([first.remoteMutations, first.externalCalls, first.realPayments, first.realSettlements], [0, 0, 0, 0]);
});

test("the MONEY LOOP stops truthfully at the first denied boundary", () => {
  const result = runLocalMoneyLoop(step4FixtureInput, { ...step4FixtureContext, approvals: [] });
  assert.equal(result.status, "BROKEN");
  assert.equal(result.brokenAt, "LIVE_CONSULTING");
  assert.equal(result.steps.at(-1)?.result.ok, false);
});
