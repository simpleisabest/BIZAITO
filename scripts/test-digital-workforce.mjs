import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import { workforceRegistry } from "../src/lib/agents/workforce-registry.ts";
import { crossCheckRules } from "../src/lib/agents/cross-check.ts";
import { shouldEscalateToChief } from "../src/lib/agents/chief-of-staff.ts";
import { inspectAgentHealth } from "../src/lib/agents/watchdog.ts";
import { failSafeDecision } from "../src/lib/agents/fail-safe.ts";
import { separationOfDutiesViolations } from "../src/lib/agents/control-model.ts";
import { createAgentAuditRecord, sensitivePayloadPolicy } from "../src/lib/agents/audit-contract.ts";

test("Digital Workforce organization contains all eight departments", () => {
  assert.equal(workforceRegistry.length, 33);
  assert.equal(new Set(workforceRegistry.map((agent) => agent.department)).size, 8);
  assert.ok(workforceRegistry.some((agent) => agent.agentId === "chief-of-staff"));
});

test("minimum privilege and separation of duties are explicit", () => {
  assert.ok(workforceRegistry.every((agent) => agent.prohibitedActions.includes("permission_escalation")));
  assert.ok(workforceRegistry.every((agent) => separationOfDutiesViolations(agent).length === 0));
  assert.ok(workforceRegistry.every((agent) => !agent.permissions.canOverride));
});

test("cross-check rules separate work, control, audit, and human approval", () => {
  assert.equal(crossCheckRules.length, 5);
  assert.ok(crossCheckRules.every((rule) => rule.workAgent !== rule.controlAgent && rule.controlAgent !== rule.auditAgent && rule.humanApprovalRequired));
});

test("Chief of Staff escalates only risk or exception signals", () => {
  const base = { eventId: "e1", eventType: "member_milestone", source: "rule", sourceScope: "HQ", actorType: "SYSTEM", actorIdReference: null, targetType: "center", targetIdReference: "c1", occurredAt: "2026-01-01T00:00:00Z", riskScore: null, policyVersion: "v1", correlationId: "c1", metadataReference: null };
  assert.equal(shouldEscalateToChief({ ...base, severity: "INFO" }), false);
  assert.equal(shouldEscalateToChief({ ...base, severity: "WARNING" }, { repeatedWarning: true }), true);
  assert.equal(shouldEscalateToChief({ ...base, severity: "CRITICAL" }), true);
});

test("Watchdog and fail-safe fail closed on unsafe signals", () => {
  assert.equal(inspectAgentHealth([]).healthy, true);
  assert.equal(inspectAgentHealth(["LOOP_RISK", "SCOPE_EXCEEDED"]).failClosed, true);
  assert.equal(failSafeDecision(new Error("test")).actionBlocked, true);
});

test("audit contract blocks execution when human approval is required", () => {
  const record = createAgentAuditRecord({ executionId: "x", eventId: "e", agentId: "approval", department: "CENTER_OVERSIGHT", decision: "HUMAN_APPROVAL_REQUIRED", decisionReasonCode: "HIGH_RISK", evidenceReference: null, crossCheckAgent: "policy-auditor", riskLevel: "HIGH", actionRequested: "center_approval", actionExecuted: true, humanApprovalRequired: true, policyVersion: "v1", startedAt: "now", completedAt: "now" });
  assert.equal(record.actionExecuted, false);
  assert.ok(sensitivePayloadPolicy.includes("raw_biometric"));
});

test("workforce foundation has no external AI or database dependency", async () => {
  const files = ["workforce-types.ts", "workforce-registry.ts", "control-model.ts", "cross-check.ts", "chief-of-staff.ts", "watchdog.ts", "fail-safe.ts", "audit-contract.ts"];
  const source = (await Promise.all(files.map((file) => readFile(new URL(`../src/lib/agents/${file}`, import.meta.url), "utf8")))).join("\n");
  assert.doesNotMatch(source, /supabase|createClient|fetch\(|axios|openai|anthropic|process\.env/i);
});
