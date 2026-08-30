import assert from "node:assert/strict";
import test from "node:test";

import { centerAgentRegistry, hqAgentRegistry } from "../src/lib/agents/registry.ts";
import { getGovernanceContracts, findDuplicateResponsibilities, findCrossCheckCycles, watchdogCoverage, sensitiveScopes } from "../src/lib/agents/governance-lock.ts";
import { enforceZeroCost } from "../src/lib/agents/cost-guard.ts";

test("every execution Agent maps to exactly one official Workforce role", () => {
  const contracts = getGovernanceContracts();
  assert.equal(contracts.length, hqAgentRegistry.length + centerAgentRegistry.length);
  assert.ok(contracts.every((contract) => contract.officialRole && contract.department));
  assert.equal(new Set(contracts.map((contract) => contract.executionKey)).size, contracts.length);
});

test("duplicate responsibility and cross-check cycles are rejected", () => {
  assert.deepEqual(findDuplicateResponsibilities(), []);
  assert.deepEqual(findCrossCheckCycles(), []);
  const contracts = getGovernanceContracts();
  assert.ok(contracts.every((contract) => contract.crossCheckAgent !== contract.agentId));
});

test("data scope is least-privilege and sensitive scopes are explicit", () => {
  const contracts = getGovernanceContracts();
  assert.ok(contracts.every((contract) => contract.dataScope.length > 0 && contract.dataScope.length <= 2));
  assert.ok(sensitiveScopes.includes("SUPER_ADMIN"));
  assert.ok(contracts.every((contract) => !contract.dataScope.includes("SUPER_ADMIN") || contract.agentId === "morning-manager"));
});

test("high-risk execution has no allowed action and requires human approval", () => {
  const contracts = getGovernanceContracts();
  for (const contract of contracts.filter((item) => item.riskCeiling === "HIGH" || item.riskCeiling === "CRITICAL")) {
    assert.deepEqual(contract.allowedActions, []);
    assert.equal(contract.humanApprovalRequired, true);
  }
});

test("all execution Agents are covered by the Watchdog, including the Watchdog itself", () => {
  const coverage = watchdogCoverage();
  assert.equal(coverage.uncoveredAgentIds.length, 0);
  assert.equal(coverage.watchdogIncluded, true);
});

test("all governance contracts are zero-cost only", () => {
  assert.ok(getGovernanceContracts().every((contract) => contract.costPolicy === "ZERO_COST_ONLY"));
  assert.equal(enforceZeroCost({ estimatedCost: 0, externalAiRequested: true }).allowed, false);
});

test("governance foundation does not add UI, database, or external AI dependencies", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("../src/lib/agents/governance-lock.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /supabase|createClient|fetch\(|axios|openai|anthropic|process\.env/i);
});
