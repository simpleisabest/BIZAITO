import "server-only";

import { redirect } from "next/navigation";

import { adminPermissions, type AdminPermission } from "@/lib/admin/permissions";
import type { AdminContext } from "@/lib/admin/access-policy";
import { getCommandCenterActor } from "@/lib/command-center/guard";

/**
 * 커맨드 센터(대표님 Google 계정) 단일 운영자 컨텍스트.
 *
 * 이전에는 관리자 권한 RPC로 권한을 읽었지만, 운영자 콘솔 로그인을
 * Google 단일 화이트리스트로 통일하면서 서버 인증은 커맨드 센터가 전담한다.
 * 화면·API 어디에도 두 번째 진입 수단(비밀번호·데모 계정)은 없다.
 */
const OWNER_CONTEXT: AdminContext = {
  userId: "command-center-owner",
  accountStatus: "active",
  roles: ["super_admin"],
  permissions: [...adminPermissions],
};

export async function getCurrentAdminContext(): Promise<AdminContext | null> {
  const actor = await getCommandCenterActor();
  return actor ? OWNER_CONTEXT : null;
}

export async function hasPermission(permission: AdminPermission): Promise<boolean> {
  const context = await getCurrentAdminContext();
  return context ? context.permissions.includes(permission) : false;
}

export async function requireAdminAccess(): Promise<AdminContext> {
  const context = await getCurrentAdminContext();
  if (!context) redirect("/command-center?next=%2Fcommand");
  return context;
}

export async function requirePermission(permission: AdminPermission): Promise<AdminContext> {
  const context = await requireAdminAccess();
  if (!context.permissions.includes(permission)) redirect("/command-center?next=%2Fcommand");
  return context;
}
