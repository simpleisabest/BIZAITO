import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";

import {
  contextHasPermission,
  parseAdminContext,
  type AdminContext,
} from "@/lib/admin/access-policy";
import type { AdminPermission } from "@/lib/admin/permissions";
import { createClient } from "@/lib/supabase/server";

export const getCurrentAdminContext = cache(
  async (): Promise<AdminContext | null> => {
    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();

    if (authError || !authData.user) return null;

    const { data, error } = await supabase.rpc("get_current_admin_context");
    if (error || !Array.isArray(data) || data.length !== 1) return null;

    return parseAdminContext(data[0], authData.user.id);
  },
);

export async function hasPermission(
  permission: AdminPermission,
): Promise<boolean> {
  return contextHasPermission(await getCurrentAdminContext(), permission);
}

export async function requireAdminAccess(): Promise<AdminContext> {
  const context = await getCurrentAdminContext();
  if (!context) notFound();
  return context;
}

export async function requirePermission(
  permission: AdminPermission,
): Promise<AdminContext> {
  const context = await getCurrentAdminContext();
  if (!context) notFound();
  if (!contextHasPermission(context, permission)) notFound();
  return context;
}
