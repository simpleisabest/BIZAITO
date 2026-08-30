import type { AdminContext } from "@/lib/admin/access-policy";

const roleLabels: Readonly<Record<string, string>> = {
  super_admin: "최고 관리자",
  admin: "운영 관리자",
  finance_admin: "재무 관리자",
  content_admin: "콘텐츠 관리자",
  support_admin: "고객지원 관리자",
  security_admin: "보안 관리자",
  center_manager: "센터장",
  center_staff: "센터 운영자",
};

const rolePriority = [
  "super_admin",
  "admin",
  "security_admin",
  "finance_admin",
  "content_admin",
  "support_admin",
  "center_manager",
  "center_staff",
] as const;

export type AdminPresentationContext = Readonly<{
  userId: string;
  roleLabel: string;
  centerLabel: string | null;
  tenantScope: "hq" | "center_unavailable";
}>;

export function getAdminPresentationContext(
  context: AdminContext,
): AdminPresentationContext {
  const role = rolePriority.find((candidate) => context.roles.includes(candidate));
  const isCenterRole = role === "center_manager" || role === "center_staff";

  return {
    userId: context.userId,
    roleLabel: role ? roleLabels[role] : "승인된 관리자",
    centerLabel: null,
    tenantScope: isCenterRole ? "center_unavailable" : "hq",
  };
}
