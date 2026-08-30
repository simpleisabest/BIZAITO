import test from "node:test";
import assert from "node:assert/strict";
import { AppendOnlyAuditStore, InMemoryEventStore, StaticPermissionResolver } from "../src/lib/agents/staging-adapters.ts";
import { containsSensitiveScopeWithoutExplicitGrant, validateExecutionContract, validateInternalEvent, validateTenantScope } from "../src/lib/agents/staging-contracts.ts";
import { evaluatePolicy, isAutomaticActionAllowed } from "../src/lib/agents/policy-engine.ts";
import { routeStagingEvent } from "../src/lib/agents/staging-flow.ts";
import { inspectExecutionSignals } from "../src/lib/agents/staging-watchdog.ts";

const event = { eventId: "evt-1", eventType: "MEMBER_MILESTONE", source: "rule-engine", sourceScope: "CENTER", actorType: "SYSTEM", actorReference: null, targetType: "CENTER", targetReference: "center-a", severity: "INFO", riskScore: 0, policyVersion: "p1", correlationId: "corr-1", occurredAt: new Date().toISOString(), metadataReference: "meta-1", dataClassification: "INTERNAL", tenantScope: "CENTER:center-a", retentionClass: "STANDARD" };

test("event contract requires governance fields and minimizes sensitive payload", () => {
  assert.equal(validateInternalEvent(event, ["summary"]).valid, true);
  assert.equal(validateInternalEvent(event, ["raw_password"]).valid, false);
});

test("execution contract blocks unsafe high-risk records", () => {
  const base = { executionId: "x", eventId: "evt-1", agentId: "a", department: "SECURITY", controlLine: "CONTROL", decision: "REVIEW_REQUIRED", reasonCode: "RISK", evidenceReference: null, riskLevel: "HIGH", crossCheckRequired: true, crossCheckAgent: "audit", humanApprovalRequired: true, requestedAction: "center_close", allowedAction: null, blockedAction: "center_close", costStatus: "ZERO_COST", startedAt: new Date().toISOString(), completedAt: null, resultStatus: "REVIEW_REQUIRED" };
  assert.equal(validateExecutionContract(base).valid, true);
  assert.equal(validateExecutionContract({ ...base, humanApprovalRequired: false }).valid, false);
});

test("tenant scope and sensitive grants are explicit", () => {
  assert.equal(validateTenantScope("CENTER", "CENTER:center-a"), true);
  assert.equal(validateTenantScope("CENTER", "CENTER:center-b"), true);
  assert.equal(validateTenantScope("CENTER", "*"), false);
  assert.equal(containsSensitiveScopeWithoutExplicitGrant(["PAYMENT"], ["PAYMENT"]), false);
  assert.equal(containsSensitiveScopeWithoutExplicitGrant(["PAYMENT"], []), true);
});

test("local adapters are isolated and audit append-only", () => {
  const events = new InMemoryEventStore(); events.append(event); assert.equal(events.list().length, 1);
  const audits = new AppendOnlyAuditStore(); const record = { executionId: "x", eventId: "evt-1", agentId: "a", department: "AUDIT", controlLine: "AUDIT", decision: "NORMAL", reasonCode: "OK", evidenceReference: null, riskLevel: "LOW", crossCheckRequired: false, crossCheckAgent: null, humanApprovalRequired: false, requestedAction: null, allowedAction: null, blockedAction: null, costStatus: "ZERO_COST", startedAt: "now", completedAt: "now", resultStatus: "SUCCEEDED" };
  audits.append(record); assert.equal(audits.list().length, 1); assert.equal(Object.isFrozen(audits.list()[0]), true);
});

test("permission resolver denies wildcard tenant access", () => {
  const resolver = new StaticPermissionResolver({ security: ["SECURITY_EVENT"] });
  assert.equal(resolver.canRead("security", "SECURITY_EVENT", "CENTER:a"), true);
  assert.equal(resolver.canRead("security", "SECURITY_EVENT", "*"), false);
});

test("policy matrix warns, reviews, and blocks cost", () => {
  assert.equal(evaluatePolicy({ event, agentRisk: "LOW", dataScope: [] }), "ALLOW");
  assert.equal(evaluatePolicy({ event: { ...event, severity: "WARNING" }, agentRisk: "LOW", dataScope: [] }), "WARN");
  assert.equal(evaluatePolicy({ event, agentRisk: "HIGH", dataScope: [] }), "REVIEW_REQUIRED");
  assert.equal(evaluatePolicy({ event, agentRisk: "LOW", dataScope: [], estimatedCost: 1 }), "COST_BLOCKED");
  assert.equal(isAutomaticActionAllowed("HUMAN_APPROVAL_REQUIRED", "HIGH"), false);
});

test("high-risk flow never executes and requires audit", () => {
  const result = routeStagingEvent({ event, agentId: "security", agentRisk: "CRITICAL", dataScope: [], requestedAction: "center_close" });
  assert.equal(result.actionExecuted, false); assert.equal(result.auditRequired, true); assert.equal(result.decision, "HUMAN_APPROVAL_REQUIRED");
});

test("watchdog detects loops, scope violations, cost and cross-check bypass", () => {
  const result = inspectExecutionSignals({ loopCount: 2, scopeViolation: true, estimatedCost: 1, crossCheckBypassed: true });
  assert.deepEqual(result.signals, ["EXECUTION_LOOP", "SCOPE_VIOLATION", "COST_VIOLATION", "CROSS_CHECK_BYPASS"]);
  assert.equal(result.failClosed, true);
});

test("watchdog covers itself as an auditable execution", () => {
  const result = inspectExecutionSignals({ agentConflict: true });
  assert.equal(result.requiresReview, true);
});
