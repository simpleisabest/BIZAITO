import type { AccessibleCenter } from "@/lib/center/access-policy";

export type WorkspaceContext = Readonly<{
  id: string;
  label: string;
  kind: "all" | "center" | "consulting" | "instructor" | "creator";
  status: "active" | "preview" | "gate_required";
  scopeSource: string;
}>;

export function buildWorkspaceContexts(centers: readonly AccessibleCenter[]): WorkspaceContext[] {
  return [
    { id: "all", label: "전체 업무", kind: "all", status: "active", scopeSource: "member-owned queries only" },
    ...centers.map((center) => ({ id: `center:${center.centerId}`, label: center.centerName, kind: "center" as const, status: "active" as const, scopeSource: `center_memberships:${center.centerId}` })),
    { id: "consulting", label: "내 컨설팅", kind: "consulting", status: "gate_required", scopeSource: "consultant assignment model missing" },
    { id: "instructor", label: "내 강의", kind: "instructor", status: "preview", scopeSource: "instructor proposal not remotely verified" },
    { id: "creator", label: "내 제작", kind: "creator", status: "preview", scopeSource: "creator profile/assignment integration pending" },
  ];
}

export function canAggregateContext(context: WorkspaceContext): boolean {
  return context.id === "all" || (context.kind === "center" && context.status === "active");
}
