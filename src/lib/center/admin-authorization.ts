import "server-only";

import { cache } from "react";
import { notFound, redirect } from "next/navigation";

import { getAccessibleCenters, getCurrentCenterContext } from "@/lib/center/authorization";
import { isDedicatedCenterManagerContext } from "@/lib/center/access-policy";

export const getCurrentCenterAdmin = cache(async () => {
  const centers = (await getAccessibleCenters()).filter(
    (center) => center.tenantScope === "center" && center.centerRole === "center_manager",
  );
  const selected = centers[0];
  if (!selected) return null;

  const context = await getCurrentCenterContext(selected.centerId);
  if (!isDedicatedCenterManagerContext(context)) return null;

  return context;
});

export async function requireCurrentCenterAdmin() {
  const context = await getCurrentCenterAdmin();
  if (!context) notFound();
  return context;
}

export async function requireCenterAdminRoute(locale: string) {
  const context = await getCurrentCenterAdmin();
  if (!context) redirect(`/login?next=/${encodeURIComponent(locale)}/center/admin`);
  return context;
}
