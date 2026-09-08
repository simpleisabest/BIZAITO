import "server-only";

import { cache } from "react";

import { requireCurrentCenterAdmin } from "@/lib/center/admin-authorization";
import { createClient } from "@/lib/supabase/server";

export type CenterAdminModel = Readonly<{
  center: { id: string; code: string; name: string; status: string; type: string; region: string | null; manager: string | null };
  metrics: { members: number; newMembers: number; instructors: number; revenue: number; settlement: number; leads: number; conversion: number };
}>;

export const getCenterAdminModel = cache(async (): Promise<CenterAdminModel> => {
  const context = await requireCurrentCenterAdmin();
  const supabase = await createClient();
  const [{ data: center }, { data: profile }] = await Promise.all([
    supabase.from("centers").select("id,code,name,status,center_type,region").eq("id", context.centerId).single(),
    supabase.from("profiles").select("display_name").eq("id", context.userId).single(),
  ]);

  if (!center || center.id !== context.centerId) throw new Error("CENTER_SCOPE_MISMATCH");

  return {
    center: {
      id: context.centerId,
      code: center.code,
      name: center.name,
      status: center.status,
      type: center.center_type,
      region: center.region,
      manager: profile?.display_name ?? null,
    },
    // Operational domain tables are not center-bound yet. Fail closed with
    // empty aggregates instead of querying or inventing cross-tenant data.
    metrics: { members: 0, newMembers: 0, instructors: 0, revenue: 0, settlement: 0, leads: 0, conversion: 0 },
  };
});
