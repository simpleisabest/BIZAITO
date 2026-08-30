import type { PermissionFlag, WorkforceAgent } from "./workforce-types.ts";

export const threeLineControl = {
  WORK: "업무 수행·계산·탐지",
  CONTROL: "규칙·권한·정책·금액 검증",
  AUDIT: "독립적 사후 또는 중요 사전 감사",
} as const;

const incompatible: readonly (readonly [PermissionFlag, PermissionFlag])[] = [["canExecute", "canApprove"], ["canAnalyze", "canOverride"], ["canObserve", "canOverride"]];

export function separationOfDutiesViolations(agent: WorkforceAgent) {
  return incompatible.filter(([first, second]) => agent.permissions[first] && agent.permissions[second]);
}

export function canPerform(agent: WorkforceAgent, permission: PermissionFlag) {
  return agent.permissions[permission] && separationOfDutiesViolations(agent).length === 0;
}
