import type { AgentExecutionContract, PolicyDecision, StagingInternalEvent } from "./staging-contracts.ts";

export interface EventStoreAdapter {
  append(event: StagingInternalEvent): void;
  list(): readonly StagingInternalEvent[];
}
export interface AuditStoreAdapter {
  append(record: AgentExecutionContract): void;
  list(): readonly AgentExecutionContract[];
}
export interface PermissionResolver { canRead(agentId: string, scope: string, tenantScope: string): boolean; }
export interface PolicyResolver { evaluate(input: { event: StagingInternalEvent; agentId: string; requestedAction?: string | null }): PolicyDecision; }
export interface CostLedgerAdapter { record(input: { executionId: string; estimatedCost: number; externalAiUsed: boolean }): void; }
export interface WatchdogStoreAdapter { append(signal: { executionId: string; code: string; agentId: string }): void; }

export class InMemoryEventStore implements EventStoreAdapter {
  private readonly events: StagingInternalEvent[] = [];
  append(event: StagingInternalEvent) { this.events.push(Object.freeze({ ...event })); }
  list() { return this.events.slice(); }
}

export class AppendOnlyAuditStore implements AuditStoreAdapter {
  private readonly records: AgentExecutionContract[] = [];
  append(record: AgentExecutionContract) { this.records.push(Object.freeze({ ...record })); }
  list() { return this.records.slice(); }
}

export class StaticPermissionResolver implements PermissionResolver {
  private readonly grants: Readonly<Record<string, readonly string[]>>;
  constructor(grants: Readonly<Record<string, readonly string[]>>) { this.grants = grants; }
  canRead(agentId: string, scope: string, tenantScope: string) { return tenantScope !== "*" && (this.grants[agentId] ?? []).includes(scope); }
}

export class NoopCostLedger implements CostLedgerAdapter {
  readonly entries: Array<{ executionId: string; estimatedCost: number; externalAiUsed: boolean }> = [];
  record(input: { executionId: string; estimatedCost: number; externalAiUsed: boolean }) { this.entries.push({ ...input }); }
}
