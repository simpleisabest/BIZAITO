import type { AdminContext } from "@/lib/admin/access-policy";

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
    // 커맨드 센터는 대표님 한 분만 들어오므로 역할명은 하나로 고정한다.
    roleLabel: "대표님",
    centerLabel: null,
    tenantScope: isCenterRole ? "center_unavailable" : "hq",
  };
}
