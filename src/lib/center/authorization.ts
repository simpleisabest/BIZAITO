import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";

import {
  centerContextHasPermission,
  centerContextHasRole,
  isCenterId,
  parseAccessibleCenter,
  parseCenterContext,
  type AccessibleCenter,
  type CenterContext,
  type CenterPermission,
  type CenterRole,
} from "@/lib/center/access-policy";
import { createClient } from "@/lib/supabase/server";

export const getCurrentCenterContext = cache(
  async (requestedCenterId: string): Promise<CenterContext | null> => {
    if (!isCenterId(requestedCenterId)) return null;

    const supabase = await createClient();
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) return null;

    const { data, error } = await supabase.rpc("get_current_center_context", {
      requested_center_id: requestedCenterId,
    });
    if (error || !Array.isArray(data) || data.length !== 1) return null;

    return parseCenterContext(data[0], authData.user.id, requestedCenterId);
  },
);

export const getAccessibleCenters = cache(async (): Promise<AccessibleCenter[]> => {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) return [];

  const { data, error } = await supabase.rpc("get_accessible_centers");
  if (error || !Array.isArray(data)) return [];

  return data.flatMap((row) => {
    const center = parseAccessibleCenter(row);
    return center ? [center] : [];
  });
});

export async function requireCenterAccess(centerId: string): Promise<CenterContext> {
  const context = await getCurrentCenterContext(centerId);
  if (!context) notFound();
  return context;
}

export async function requireCenterPermission(
  centerId: string,
  permission: CenterPermission,
): Promise<CenterContext> {
  const context = await getCurrentCenterContext(centerId);
  if (!context || !centerContextHasPermission(context, permission)) notFound();
  return context;
}

export async function requireCenterRole(
  centerId: string,
  roles: readonly Exclude<CenterRole, "super_admin">[],
): Promise<CenterContext> {
  const context = await getCurrentCenterContext(centerId);
  if (!context || !centerContextHasRole(context, roles)) notFound();
  return context;
}

