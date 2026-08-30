import "server-only";
import { redirect } from "next/navigation";
import { getCurrentMemberAccess } from "@/lib/auth/member-access";
import { createClient } from "@/lib/supabase/server";

/** Canonical value from the existing reporters.verification_status CHECK constraint. */
export const CANONICAL_REPORTER_VERIFICATION_STATUS = "verified" as const;
export type ReporterVerificationStatus = "pending" | "verified" | "suspended" | "revoked";

export function canReporterWriteNews(status: string | null | undefined, accountActive: boolean) {
  return accountActive && status === CANONICAL_REPORTER_VERIFICATION_STATUS;
}

export async function getReporterWriteAccess() {
  const access = await getCurrentMemberAccess();
  if (access.status !== "active" || !access.user) return { allowed: false as const };
  const supabase = await createClient();
  const { data } = await supabase.from("reporters").select("id,verification_status").eq("profile_id", access.user.id).maybeSingle();
  return { allowed: canReporterWriteNews(data?.verification_status, access.user.role !== "disabled") };
}

export async function requireApprovedReporter(locale: string) {
  const access = await getReporterWriteAccess();
  if (!access.allowed) redirect(`/login?next=/${encodeURIComponent(locale)}/news/write`);
  return access;
}
