import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { centerAgentRegistry, hqAgentRegistry } from "../src/lib/agents/registry.ts";
import { planAgentExecution } from "../src/lib/agents/gateway.ts";
import { getSharedContext, setSharedContext, clearSharedContext } from "../src/lib/agents/shared-context.ts";
import { requiresHumanReauth } from "../src/lib/agents/risk-policy.ts";
import { routeBusinessEvent } from "../src/lib/agents/event-router.ts";
import { createZeroCostExecutionRecord, enforceZeroCost } from "../src/lib/agents/cost-guard.ts";

test("HQ and Center registries contain the requested foundation agents", () => {
  assert.equal(hqAgentRegistry.length, 28);
  assert.equal(centerAgentRegistry.length, 12);
  assert.ok(hqAgentRegistry.some((agent) => agent.agentId === "notification-orchestrator"));
  assert.ok(centerAgentRegistry.some((agent) => agent.agentId === "center-morning-manager"));
  assert.ok(hqAgentRegistry.every((agent) => agent.status === "foundation"));
});

test("cost-first routing resolves deterministic and cache paths before AI", () => {
  const agent = hqAgentRegistry.find((item) => item.agentId === "morning-manager");
  assert.ok(agent);
  assert.equal(planAgentExecution(agent, { deterministicResult: true }).decisionPath, "CODE");
  assert.equal(planAgentExecution(agent, { sqlResult: true, lowCostAiAvailable: true }).decisionPath, "SQL");
  assert.equal(planAgentExecution(agent, { eventScheduled: true }).decisionPath, "EVENT");
  assert.equal(planAgentExecution(agent, { cacheHit: true, lowCostAiAvailable: true }).decisionPath, "CACHE");
  assert.equal(planAgentExecution(agent, { lowCostAiAvailable: true }).decisionPath, "NO_EXECUTION");
});

test("event routing is selective and does not poll every agent", () => {
  const selected = routeBusinessEvent({ type: "member_milestone", scope: "CENTER", centerId: "center-a" }, [...hqAgentRegistry, ...centerAgentRegistry]);
  assert.ok(selected.some((agent) => agent.agentId === "event-detection"));
  assert.ok(selected.some((agent) => agent.agentId === "center-growth"));
  assert.ok(!selected.some((agent) => agent.agentId === "payment-anomaly"));
});

test("high-risk agents never execute autonomously", () => {
  const agent = hqAgentRegistry.find((item) => item.agentId === "approval");
  assert.ok(agent);
  const plan = planAgentExecution(agent, { lowCostAiAvailable: true, premiumApproved: true });
  assert.equal(plan.decisionPath, "NO_EXECUTION");
  assert.equal(requiresHumanReauth(agent.actionClass, agent.riskLevel), true);
});

test("shared context is local, reusable, and expires deterministically", () => {
  clearSharedContext();
  setSharedContext("center:today", { members: 7 }, 100, 1_000);
  assert.deepEqual(getSharedContext("center:today", 1_099), { members: 7 });
  assert.equal(getSharedContext("center:today", 1_100), undefined);
});

test("zero-cost guard blocks paid or external AI execution", () => {
  assert.equal(enforceZeroCost({ estimatedCost: 0 }).allowed, true);
  assert.equal(enforceZeroCost({ estimatedCost: 0, externalAiRequested: true }).allowed, false);
  assert.equal(enforceZeroCost({ estimatedCost: 0.01 }).allowed, false);
  const record = createZeroCostExecutionRecord({
    executionId: "exec-demo",
    agentId: "morning-manager",
    trigger: "member_milestone",
    plan: { executionLevel: "RULE_ENGINE", decisionPath: "RULE", aiUsed: false, reason: "demo" },
  });
  assert.equal(record.externalAiUsed, false);
  assert.equal(record.estimatedCost, 0);
});

test("agent foundation has no external AI or database dependency", async () => {
  const files = ["src/lib/agents/types.ts", "src/lib/agents/registry.ts", "src/lib/agents/cost-router.ts", "src/lib/agents/shared-context.ts", "src/lib/agents/gateway.ts", "src/lib/agents/risk-policy.ts"];
  const source = (await Promise.all(files.map((file) => readFile(new URL(`../${file}`, import.meta.url), "utf8")))).join("\n");
  assert.doesNotMatch(source, /supabase|createClient|fetch\(|axios|openai|anthropic|process\.env/i);
});
