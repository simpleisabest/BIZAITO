import type { AdminContext } from "@/lib/admin/access-policy";

const roleLabels: Readonly<Record<string, string>> = {
  super_admin: "SUPER ADMIN",
  admin: "ADMIN",
  finance_admin: "FINANCE ADMIN",
  content_admin: "CONTENT ADMIN",
  support_admin: "SUPPORT ADMIN",
  security_admin: "SECURITY ADMIN",
  center_manager: "CENTER MANAGER",
  center_staff: "CENTER STAFF",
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
    roleLabel: role ? roleLabels[role] : "AUTHORIZED ADMIN",
    centerLabel: null,
    tenantScope: isCenterRole ? "center_unavailable" : "hq",
  };
}

