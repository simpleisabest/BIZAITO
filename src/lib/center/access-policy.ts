import type { AdminPermission } from "../admin/permissions.ts";
import { isAdminPermission } from "../admin/permissions.ts";

export type CenterRole = "super_admin" | "center_manager" | "center_staff";
export type CenterType = "physical" | "digital" | "partner";
export type CenterStatus = "pending" | "active" | "suspended" | "closed";
export type CenterPermission = Extract<AdminPermission, `center.${string}`>;

export type CenterContext = Readonly<{
  userId: string;
  centerId: string;
  centerCode: string;
  centerName: string;
  centerType: CenterType;
  centerStatus: CenterStatus;
  tenantScope: "global" | "center";
  centerRole: CenterRole;
  permissions: readonly CenterPermission[];
}>;

export type AccessibleCenter = Readonly<{
  centerId: string;
  centerCode: string;
  centerName: string;
  centerType: CenterType;
  centerStatus: CenterStatus;
  tenantScope: "global" | "center";
  centerRole: CenterRole;
}>;

type CenterContextRow = Readonly<Record<string, unknown>>;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const centerTypes = new Set<CenterType>(["physical", "digital", "partner"]);
const centerStatuses = new Set<CenterStatus>(["pending", "active", "suspended", "closed"]);
const centerRoles = new Set<CenterRole>(["super_admin", "center_manager", "center_staff"]);

export function isCenterId(value: string): boolean {
  return uuidPattern.test(value);
}

export function isCenterPermission(value: unknown): value is CenterPermission {
  return isAdminPermission(value) && value.startsWith("center.");
}

export function parseCenterContext(
  row: CenterContextRow | null | undefined,
  authenticatedUserId: string,
  requestedCenterId: string,
): CenterContext | null {
  if (
    !row ||
    row.user_id !== authenticatedUserId ||
    row.center_id !== requestedCenterId ||
    !isCenterId(requestedCenterId) ||
    typeof row.center_code !== "string" ||
    typeof row.center_name !== "string" ||
    !centerTypes.has(row.center_type as CenterType) ||
    !centerStatuses.has(row.center_status as CenterStatus) ||
    (row.tenant_scope !== "global" && row.tenant_scope !== "center") ||
    !centerRoles.has(row.center_role as CenterRole) ||
    !Array.isArray(row.permission_codes)
  ) {
    return null;
  }

  const permissions = [...new Set(row.permission_codes.filter(isCenterPermission))];
  if (!permissions.includes("center.read")) return null;
  if (row.tenant_scope === "center" && row.center_status !== "active") return null;
  if (row.tenant_scope === "global" && row.center_role !== "super_admin") return null;

  return {
    userId: authenticatedUserId,
    centerId: requestedCenterId,
    centerCode: row.center_code,
    centerName: row.center_name,
    centerType: row.center_type as CenterType,
    centerStatus: row.center_status as CenterStatus,
    tenantScope: row.tenant_scope,
    centerRole: row.center_role as CenterRole,
    permissions,
  };
}

export function parseAccessibleCenter(row: CenterContextRow): AccessibleCenter | null {
  if (
    typeof row.center_id !== "string" ||
    !isCenterId(row.center_id) ||
    typeof row.center_code !== "string" ||
    typeof row.center_name !== "string" ||
    !centerTypes.has(row.center_type as CenterType) ||
    !centerStatuses.has(row.center_status as CenterStatus) ||
    (row.tenant_scope !== "global" && row.tenant_scope !== "center") ||
    !centerRoles.has(row.center_role as CenterRole)
  ) return null;

  if (row.tenant_scope === "center" && row.center_status !== "active") return null;
  if (row.tenant_scope === "global" && row.center_role !== "super_admin") return null;

  return {
    centerId: row.center_id,
    centerCode: row.center_code,
    centerName: row.center_name,
    centerType: row.center_type as CenterType,
    centerStatus: row.center_status as CenterStatus,
    tenantScope: row.tenant_scope,
    centerRole: row.center_role as CenterRole,
  };
}

export function centerContextHasPermission(
  context: CenterContext | null,
  permission: CenterPermission,
): boolean {
  return context?.permissions.includes(permission) ?? false;
}

export function centerContextHasRole(
  context: CenterContext | null,
  roles: readonly Exclude<CenterRole, "super_admin">[],
): boolean {
  return context?.tenantScope === "global" || (context ? roles.includes(context.centerRole as Exclude<CenterRole, "super_admin">) : false);
}

export function isDedicatedCenterManagerContext(context: CenterContext | null): context is CenterContext {
  return Boolean(
    context &&
    context.tenantScope === "center" &&
    context.centerRole === "center_manager" &&
    context.centerStatus === "active" &&
    context.permissions.includes("center.read"),
  );
}
