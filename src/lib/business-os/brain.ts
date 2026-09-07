export type BrainAgent = "HEAD" | "DATA" | "SALES" | "CRM" | "PROJECT" | "REPORT_QA";
export type BrainEventType = "TASK_CREATED" | "ROUTED" | "AGENT_STARTED" | "TOOL_CALLED" | "RESULT" | "QA" | "APPROVAL" | "COMPLETED" | "ERROR";

export type BrainTask = Readonly<{
  taskId: string;
  command: string;
  allowedOperations: readonly ("READ" | "ANALYZE" | "SUMMARIZE" | "CREATE_TASK" | "ROUTE" | "DRAFT_REPORT")[];
  evidenceIds: readonly string[];
  approvalState: "NOT_REQUIRED" | "PENDING" | "APPROVED" | "REJECTED";
}>;

export type BrainEvent = Readonly<{
  eventId: string;
  taskId: string;
  type: BrainEventType;
  agent: BrainAgent;
  occurredAt: string;
  message: string;
  evidenceIds: readonly string[];
  demo: true;
}>;

export function routeBrainTask(command: string): BrainAgent[] {
  const route: BrainAgent[] = ["HEAD"];
  if (/data|evidence|분석|근거/i.test(command)) route.push("DATA");
  if (/lead|sales|매출|영업/i.test(command)) route.push("SALES");
  if (/customer|crm|고객/i.test(command)) route.push("CRM");
  if (/project|task|실행|프로젝트/i.test(command)) route.push("PROJECT");
  route.push("REPORT_QA");
  return [...new Set(route)];
}

export function createMockBrainEvents(task: BrainTask, now = "2026-09-07T00:00:00.000Z"): BrainEvent[] {
  const agents = routeBrainTask(task.command);
  const events: BrainEvent[] = [{ eventId: `${task.taskId}:created`, taskId: task.taskId, type: "TASK_CREATED", agent: "HEAD", occurredAt: now, message: "DEMO task created", evidenceIds: task.evidenceIds, demo: true }];
  for (const agent of agents.slice(1)) events.push({ eventId: `${task.taskId}:route:${agent}`, taskId: task.taskId, type: "ROUTED", agent, occurredAt: now, message: `DEMO route to ${agent}`, evidenceIds: task.evidenceIds, demo: true });
  events.push({ eventId: `${task.taskId}:approval`, taskId: task.taskId, type: "APPROVAL", agent: "HEAD", occurredAt: now, message: "Human review remains required before high-risk execution", evidenceIds: task.evidenceIds, demo: true });
  return events;
}
