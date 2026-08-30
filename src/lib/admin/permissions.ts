export const adminPermissions = [
  "admin.access",
  "members.read",
  "members.manage",
  "roles.manage",
  "content.moderate",
  "data.read",
  "data.manage",
  "legal.manage",
  "security.read",
  "security.manage",
  "finance.read",
  "finance.manage",
  "settings.manage",
  "center.read",
  "center.create",
  "center.update",
  "center.assign_manager",
  "center.manage_staff",
  "center.suspend",
  "center.audit",
] as const;

export type AdminPermission = (typeof adminPermissions)[number];

export const adminRoleCodes = [
  "super_admin",
  "admin",
  "finance_admin",
  "content_admin",
  "support_admin",
  "security_admin",
  "center_manager",
  "center_staff",
] as const;

export type AdminRoleCode = (typeof adminRoleCodes)[number];

export function isAdminPermission(value: unknown): value is AdminPermission {
  return typeof value === "string" &&
    (adminPermissions as readonly string[]).includes(value);
}
