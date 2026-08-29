import {
  isAdminPermission,
  type AdminPermission,
} from "./permissions.ts";

export type AdminContext = Readonly<{
  userId: string;
  accountStatus: "active";
  roles: readonly string[];
  permissions: readonly AdminPermission[];
}>;

type AdminContextRow = Readonly<{
  user_id?: unknown;
  account_status?: unknown;
  role_codes?: unknown;
  permission_codes?: unknown;
}>;

export function parseAdminContext(
  row: AdminContextRow | null | undefined,
  authenticatedUserId: string,
): AdminContext | null {
  if (
    !row ||
    typeof row.user_id !== "string" ||
    row.user_id !== authenticatedUserId ||
    row.account_status !== "active" ||
    !Array.isArray(row.role_codes) ||
    !row.role_codes.every((role) => typeof role === "string") ||
    !Array.isArray(row.permission_codes)
  ) {
    return null;
  }

  const permissions = row.permission_codes.filter(isAdminPermission);
  if (!permissions.includes("admin.access")) return null;

  return {
    userId: row.user_id,
    accountStatus: "active",
    roles: [...new Set(row.role_codes)],
    permissions: [...new Set(permissions)],
  };
}

export function contextHasPermission(
  context: AdminContext | null,
  permission: AdminPermission,
): boolean {
  return context?.permissions.includes(permission) ?? false;
}
